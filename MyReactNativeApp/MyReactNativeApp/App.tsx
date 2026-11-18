// Chef's Menu Manager — Part 3 (Final POE)
// Builds on the Part 2 two-scene application.
// Scene 1: Home — statistics, search, course filters, and menu list.
// Scene 2: Add/Edit — one reusable form for creating or updating a dish.
//
// References:
// React Native (n.d.) Components and APIs. https://reactnative.dev/docs/components-and-apis
// React (n.d.) useState. https://react.dev/reference/react/useState
// React (n.d.) Sharing state between components. https://react.dev/learn/sharing-state-between-components

import React, { useMemo, useState } from 'react';
import {
  Button,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  SafeAreaView,
} from 'react-native';

// Describes the information saved for each dish.
type MenuItem = {
  id: string;
  name: string;
  description: string;
  course: string;
  price: string;
};

type Scene = 'home' | 'form';
type CourseFilter = 'All' | 'Starter' | 'Main Course' | 'Dessert';

const courses = ['Starter', 'Main Course', 'Dessert'];
const filters: CourseFilter[] = ['All', 'Starter', 'Main Course', 'Dessert'];

// Reusable statistic card used for each menu statistic.
function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

// Reusable menu item card with Edit and Delete actions.
function MenuItemCard({
  item,
  onEdit,
  onDelete,
}: {
  item: MenuItem;
  onEdit: (item: MenuItem) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <View style={styles.menuCard}>
      <View style={styles.itemHeading}>
        <Text style={styles.dishName}>{item.name}</Text>
        <Text style={styles.price}>R {item.price}</Text>
      </View>
      <Text style={styles.courseTag}>{item.course}</Text>
      <Text style={styles.itemDescription}>{item.description}</Text>
      <View style={styles.cardActions}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => onEdit(item)}
          accessibilityRole="button"
          accessibilityLabel={`Edit ${item.name}`}
        >
          <Text style={styles.editButtonText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => onDelete(item.id)}
          accessibilityRole="button"
          accessibilityLabel={`Delete ${item.name}`}
        >
          <Text style={styles.deleteButtonText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function App() {
  // Scene state controls which of the two main screens is displayed.
  const [scene, setScene] = useState<Scene>('home');

  // Menu data is held in state so the screen updates immediately after changes.
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);

  // Form state is shared by Add and Edit modes.
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [course, setCourse] = useState('Main Course');
  const [price, setPrice] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  // Search, filter, validation, feedback and delete-confirmation state.
  const [searchText, setSearchText] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<CourseFilter>('All');
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Calculate statistics from the full menu, not the filtered results.
  const totalItems = menuItems.length;
  const averagePrice = totalItems === 0
    ? 0
    : menuItems.reduce((sum, item) => sum + Number(item.price), 0) / totalItems;
  const starterCount = menuItems.filter(item => item.course === 'Starter').length;
  const mainCount = menuItems.filter(item => item.course === 'Main Course').length;
  const dessertCount = menuItems.filter(item => item.course === 'Dessert').length;

  // Search by name and filter by course. Both can be used together.
  const displayedItems = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    return menuItems.filter(item => {
      const matchesName = item.name.toLowerCase().includes(query);
      const matchesCourse = selectedFilter === 'All' || item.course === selectedFilter;
      return matchesName && matchesCourse;
    });
  }, [menuItems, searchText, selectedFilter]);

  // Open a blank form for adding a new dish.
  function openAddForm() {
    setEditingId(null);
    setName('');
    setDescription('');
    setCourse('Main Course');
    setPrice('');
    setError('');
    setFeedback('');
    setScene('form');
  }

  // Load an existing dish into the form for editing.
  function openEditForm(item: MenuItem) {
    setEditingId(item.id);
    setName(item.name);
    setDescription(item.description);
    setCourse(item.course);
    setPrice(item.price);
    setError('');
    setFeedback('');
    setScene('form');
  }

  // Validate the form and then add a new dish or update the existing dish.
  function saveMenuItem() {
    const cleanName = name.trim();
    const cleanDescription = description.trim();
    const cleanPrice = price.trim().replace(',', '.');
    const priceNumber = Number(cleanPrice);

    if (!cleanName || !cleanDescription || !course || !cleanPrice) {
      setError('Please complete all fields before saving.');
      return;
    }

    if (!Number.isFinite(priceNumber) || priceNumber <= 0) {
      setError('Enter a valid price greater than R0.00.');
      return;
    }

    if (editingId) {
      // Replace only the selected dish; all other menu items remain unchanged.
      setMenuItems(currentItems =>
        currentItems.map(item =>
          item.id === editingId
            ? {
                ...item,
                name: cleanName,
                description: cleanDescription,
                course,
                price: priceNumber.toFixed(2),
              }
            : item
        )
      );
      setFeedback('Menu item updated successfully.');
    } else {
      // Add the new dish to the beginning of the menu list.
      const newItem: MenuItem = {
        id: `${Date.now()}-${Math.random()}`,
        name: cleanName,
        description: cleanDescription,
        course,
        price: priceNumber.toFixed(2),
      };
      setMenuItems(currentItems => [newItem, ...currentItems]);
      setFeedback('Menu item added successfully.');
    }

    // Clear the form and return to the Home scene.
    setName('');
    setDescription('');
    setCourse('Main Course');
    setPrice('');
    setError('');
    setEditingId(null);
    setScene('home');
  }

  // Show an inline confirmation before permanently deleting an item.
  function askToDelete(id: string) {
    setDeleteId(id);
    setFeedback('');
  }

  // Delete the confirmed item and update the list and statistics immediately.
  function confirmDelete() {
    if (!deleteId) return;
    setMenuItems(currentItems => currentItems.filter(item => item.id !== deleteId));
    setDeleteId(null);
    setFeedback('Menu item deleted.');
  }

  // Return to Home without saving any unsaved form changes.
  function cancelForm() {
    setError('');
    setEditingId(null);
    setScene('home');
  }

  // Remove search and course filtering to show the complete menu again.
  function clearSearchAndFilter() {
    setSearchText('');
    setSelectedFilter('All');
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#1D4532" />

      {/* Shared app header used by both scenes. */}
      <View style={styles.header}>
        <Text style={styles.appTitle}>Chef's Menu Manager</Text>
        <Text style={styles.subtitle}>
          {scene === 'home' ? 'Manage your restaurant menu' : editingId ? 'Update a menu item' : 'Create a menu item'}
        </Text>
      </View>

      {scene === 'home' ? (
        // SCENE 1: HOME — statistics, search/filter controls and menu cards.
        <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
          {feedback !== '' && (
            <View style={styles.successBanner}>
              <Text style={styles.successText}>{feedback}</Text>
              <TouchableOpacity onPress={() => setFeedback('')}>
                <Text style={styles.dismissText}>×</Text>
              </TouchableOpacity>
            </View>
          )}

          <Text style={styles.sectionTitle}>Menu overview</Text>

          {/* Overall menu statistics. */}
          <View style={styles.statsRow}>
            <StatCard label="Total dishes" value={String(totalItems)} />
            <StatCard label="Average price" value={`R ${averagePrice.toFixed(2)}`} />
          </View>
          <View style={styles.courseStats}>
            <View style={styles.courseStat}>
              <Text style={styles.courseStatNumber}>{starterCount}</Text>
              <Text style={styles.courseStatLabel}>Starters</Text>
            </View>
            <View style={styles.courseStat}>
              <Text style={styles.courseStatNumber}>{mainCount}</Text>
              <Text style={styles.courseStatLabel}>Main courses</Text>
            </View>
            <View style={styles.courseStat}>
              <Text style={styles.courseStatNumber}>{dessertCount}</Text>
              <Text style={styles.courseStatLabel}>Desserts</Text>
            </View>
          </View>

          {/* Search field filters the displayed menu by dish name. */}
          <Text style={styles.sectionTitle}>Find a dish</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search by dish name..."
            placeholderTextColor="#7A847D"
            value={searchText}
            onChangeText={setSearchText}
            returnKeyType="search"
          />

          {/* Course filter buttons. */}
          <View style={styles.filterRow}>
            {filters.map(filter => {
              const selected = selectedFilter === filter;
              return (
                <TouchableOpacity
                  key={filter}
                  style={[styles.filterButton, selected && styles.filterButtonSelected]}
                  onPress={() => setSelectedFilter(filter)}
                >
                  <Text style={[styles.filterText, selected && styles.filterTextSelected]}>
                    {filter}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {(searchText !== '' || selectedFilter !== 'All') && (
            <TouchableOpacity style={styles.clearButton} onPress={clearSearchAndFilter}>
              <Text style={styles.clearButtonText}>Clear search and filter</Text>
            </TouchableOpacity>
          )}

          <View style={styles.listHeading}>
            <Text style={styles.sectionTitle}>Menu items</Text>
            <Text style={styles.resultCount}>{displayedItems.length} shown</Text>
          </View>

          {displayedItems.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>
                {menuItems.length === 0 ? 'Your menu is empty' : 'No matching dishes'}
              </Text>
              <Text style={styles.emptyText}>
                {menuItems.length === 0
                  ? 'Add your first dish using the button below.'
                  : 'Try another search or course filter, or clear the filters.'}
              </Text>
            </View>
          ) : (
            displayedItems.map(item => (
              <MenuItemCard
                key={item.id}
                item={item}
                onEdit={openEditForm}
                onDelete={askToDelete}
              />
            ))
          )}

          {/* Inline delete confirmation avoids an alert popup. */}
          {deleteId !== null && (
            <View style={styles.confirmBox}>
              <Text style={styles.confirmText}>Delete this menu item? This cannot be undone.</Text>
              <View style={styles.confirmActions}>
                <TouchableOpacity style={styles.confirmDeleteButton} onPress={confirmDelete}>
                  <Text style={styles.confirmDeleteText}>Yes, delete</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.keepButton} onPress={() => setDeleteId(null)}>
                  <Text style={styles.keepText}>Keep item</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          <View style={styles.primaryAction}>
            <Button title="+  Add menu item" onPress={openAddForm} color="#285B43" />
          </View>
        </ScrollView>
      ) : (
        // SCENE 2: ADD/EDIT — the same form handles both creating and updating.
        <ScrollView
          style={styles.screen}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <TouchableOpacity style={styles.backButton} onPress={cancelForm}>
            <Text style={styles.backButtonText}>‹  Back to menu</Text>
          </TouchableOpacity>

          <View style={styles.formCard}>
            <Text style={styles.sectionTitle}>{editingId ? 'Edit menu item' : 'New menu item'}</Text>
            <Text style={styles.helperText}>Complete the details below.</Text>

            <Text style={styles.label}>Dish name *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Grilled chicken"
              placeholderTextColor="#7A847D"
              value={name}
              onChangeText={setName}
            />

            <Text style={styles.label}>Description *</Text>
            <TextInput
              style={[styles.input, styles.descriptionInput]}
              placeholder="Describe the dish"
              placeholderTextColor="#7A847D"
              value={description}
              onChangeText={setDescription}
              multiline
            />

            <Text style={styles.label}>Course *</Text>
            <View style={styles.courseOptions}>
              {courses.map(itemCourse => {
                const selected = course === itemCourse;
                return (
                  <TouchableOpacity
                    key={itemCourse}
                    style={[styles.courseButton, selected && styles.courseButtonSelected]}
                    onPress={() => setCourse(itemCourse)}
                  >
                    <Text style={[styles.courseButtonText, selected && styles.courseButtonTextSelected]}>
                      {itemCourse}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.label}>Price (R) *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 85.00"
              placeholderTextColor="#7A847D"
              value={price}
              onChangeText={setPrice}
              keyboardType="decimal-pad"
            />

            {error !== '' && <Text style={styles.errorText}>{error}</Text>}

            <View style={styles.formAction}>
              <Button
                title={editingId ? 'Save changes' : 'Save menu item'}
                onPress={saveMenuItem}
                color="#285B43"
              />
            </View>
            <TouchableOpacity style={styles.cancelButton} onPress={cancelForm}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

// Consistent styles for the Home and Add/Edit scenes.
const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F5F6F1' },
  screen: { flex: 1, backgroundColor: '#F5F6F1' },
  content: { padding: 16, paddingBottom: 36 },
  header: { backgroundColor: '#1D4532', paddingHorizontal: 20, paddingVertical: 18 },
  appTitle: { color: '#FFFFFF', fontSize: 23, fontWeight: 'bold' },
  subtitle: { color: '#E1EDE4', fontSize: 14, marginTop: 5 },
  sectionTitle: { color: '#202820', fontSize: 20, fontWeight: 'bold', marginBottom: 12 },
  helperText: { color: '#69736C', fontSize: 13, lineHeight: 19, marginBottom: 16 },
  statsRow: { flexDirection: 'row', marginBottom: 9 },
  statCard: { flex: 1, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#D9E1D9', borderRadius: 12, padding: 14, marginRight: 8 },
  statValue: { color: '#285B43', fontSize: 20, fontWeight: 'bold' },
  statLabel: { color: '#69736C', fontSize: 12, marginTop: 5 },
  courseStats: { flexDirection: 'row', backgroundColor: '#E5F0E8', borderRadius: 12, paddingVertical: 13, marginBottom: 22 },
  courseStat: { flex: 1, alignItems: 'center' },
  courseStatNumber: { color: '#285B43', fontSize: 19, fontWeight: 'bold' },
  courseStatLabel: { color: '#526057', fontSize: 11, marginTop: 3, textAlign: 'center' },
  searchInput: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#CBD5CC', borderRadius: 9, padding: 12, fontSize: 15, color: '#202820', marginBottom: 10 },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 5 },
  filterButton: { borderWidth: 1, borderColor: '#CBD5CC', backgroundColor: '#FFFFFF', borderRadius: 20, paddingVertical: 8, paddingHorizontal: 12, marginRight: 6, marginBottom: 7 },
  filterButtonSelected: { backgroundColor: '#285B43', borderColor: '#285B43' },
  filterText: { color: '#526057', fontSize: 12, fontWeight: 'bold' },
  filterTextSelected: { color: '#FFFFFF' },
  clearButton: { alignSelf: 'flex-start', paddingVertical: 5, marginBottom: 12 },
  clearButtonText: { color: '#285B43', fontSize: 13, fontWeight: 'bold', textDecorationLine: 'underline' },
  listHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  resultCount: { color: '#69736C', fontSize: 12, marginBottom: 12 },
  menuCard: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#D9E1D9', borderRadius: 12, padding: 15, marginBottom: 10 },
  itemHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  dishName: { flex: 1, color: '#202820', fontSize: 17, fontWeight: 'bold', marginRight: 10 },
  price: { color: '#285B43', fontSize: 15, fontWeight: 'bold' },
  courseTag: { color: '#285B43', backgroundColor: '#E5F0E8', alignSelf: 'flex-start', overflow: 'hidden', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4, fontSize: 12, fontWeight: 'bold', marginTop: 8 },
  itemDescription: { color: '#69736C', fontSize: 14, lineHeight: 20, marginTop: 10 },
  cardActions: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#EDF0EB', marginTop: 13, paddingTop: 10 },
  editButton: { paddingVertical: 7, paddingHorizontal: 15, backgroundColor: '#E5F0E8', borderRadius: 7, marginRight: 8 },
  editButtonText: { color: '#285B43', fontWeight: 'bold' },
  deleteButton: { paddingVertical: 7, paddingHorizontal: 15, backgroundColor: '#FCE8E6', borderRadius: 7 },
  deleteButtonText: { color: '#B42318', fontWeight: 'bold' },
  emptyCard: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#D9E1D9', borderRadius: 12, padding: 22, alignItems: 'center', marginBottom: 10 },
  emptyTitle: { color: '#202820', fontSize: 17, fontWeight: 'bold', marginBottom: 6 },
  emptyText: { color: '#69736C', fontSize: 13, textAlign: 'center', lineHeight: 19 },
  primaryAction: { marginTop: 14, overflow: 'hidden', borderRadius: 8 },
  successBanner: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#E5F0E8', borderWidth: 1, borderColor: '#B7D3BE', borderRadius: 9, padding: 11, marginBottom: 15 },
  successText: { color: '#285B43', fontWeight: 'bold', flex: 1 },
  dismissText: { color: '#285B43', fontSize: 22, paddingHorizontal: 6 },
  confirmBox: { backgroundColor: '#FFF7E6', borderColor: '#E8C879', borderWidth: 1, borderRadius: 10, padding: 13, marginTop: 6 },
  confirmText: { color: '#5C4615', fontWeight: 'bold', marginBottom: 10 },
  confirmActions: { flexDirection: 'row' },
  confirmDeleteButton: { backgroundColor: '#B42318', borderRadius: 7, padding: 9, marginRight: 8 },
  confirmDeleteText: { color: '#FFFFFF', fontWeight: 'bold' },
  keepButton: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#CBD5CC', borderRadius: 7, padding: 9 },
  keepText: { color: '#202820', fontWeight: 'bold' },
  backButton: { alignSelf: 'flex-start', paddingVertical: 8, marginBottom: 10 },
  backButtonText: { color: '#285B43', fontSize: 15, fontWeight: 'bold' },
  formCard: { backgroundColor: '#FFFFFF', padding: 17, borderRadius: 14, borderWidth: 1, borderColor: '#D9E1D9' },
  label: { color: '#202820', fontSize: 14, fontWeight: 'bold', marginBottom: 6 },
  input: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#CBD5CC', borderRadius: 8, padding: 11, fontSize: 15, marginBottom: 14, color: '#202820' },
  descriptionInput: { minHeight: 85, textAlignVertical: 'top' },
  courseOptions: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 },
  courseButton: { borderWidth: 1, borderColor: '#CBD5CC', borderRadius: 8, paddingVertical: 9, paddingHorizontal: 10, marginRight: 6, marginBottom: 6, backgroundColor: '#FFFFFF' },
  courseButtonSelected: { backgroundColor: '#E5F0E8', borderColor: '#285B43' },
  courseButtonText: { color: '#526057', fontSize: 12, fontWeight: 'bold' },
  courseButtonTextSelected: { color: '#285B43' },
  errorText: { color: '#B42318', fontWeight: 'bold', marginBottom: 12 },
  formAction: { marginTop: 3, overflow: 'hidden', borderRadius: 8 },
  cancelButton: { alignItems: 'center', padding: 12, marginTop: 6 },
  cancelButtonText: { color: '#69736C', fontWeight: 'bold' },
});
