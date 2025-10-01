import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { router } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Platform,
  RefreshControl,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../contexts/AuthContext';
import { todoAPI } from '../lib/api';
import { Todo, TodoFilter } from '../types';

export default function TodosScreen() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<TodoFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const { user, logout } = useAuth();

  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    try {
      const response = await todoAPI.getTodos();
      if (response.success && response.data) {
        setTodos(response.data);
      } else {
        Alert.alert('Error', response.error || 'Failed to fetch todos');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch todos');
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchTodos();
  };

  const toggleTodoComplete = async (todo: Todo) => {
    try {
      const response = await todoAPI.updateTodo(todo.id, {
        completed: !todo.completed,
      });

      if (response.success && response.data) {
        setTodos(prev =>
          prev.map(t => (t.id === todo.id ? response.data! : t))
        );
      } else {
        Alert.alert('Error', response.error || 'Failed to update todo');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to update todo');
    }
  };

  const deleteTodo = async (todoId: string) => {
    Alert.alert(
      'Delete Todo',
      'Are you sure you want to delete this todo?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await todoAPI.deleteTodo(todoId);
              if (response.success) {
                setTodos(prev => prev.filter(t => t.id !== todoId));
              } else {
                Alert.alert('Error', response.error || 'Failed to delete todo');
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to delete todo');
            }
          },
        },
      ]
    );
  };

  const filteredTodos = useMemo(() => {
    let filtered = todos;

    // Apply filter
    if (filter === 'completed') {
      filtered = filtered.filter(todo => todo.completed);
    } else if (filter === 'pending') {
      filtered = filtered.filter(todo => !todo.completed);
    }

    // Apply search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        todo =>
          todo.title.toLowerCase().includes(query) ||
          (todo.description && todo.description.toLowerCase().includes(query))
      );
    }

    return filtered;
  }, [todos, filter, searchQuery]);

  const stats = useMemo(() => {
    const total = todos.length;
    const completed = todos.filter(t => t.completed).length;
    const pending = total - completed;
    return { total, completed, pending };
  }, [todos]);

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.push('./login');
          },
        },
      ]
    );
  };

  const renderTodoItem = ({ item }: { item: Todo }) => (
    <View className="bg-white rounded-xl p-4 mb-3 border border-gray-100 shadow-sm">
      <View className="flex-row items-start justify-between">
        <View className="flex-1 mr-3">
          <View className="flex-row items-center mb-2">
            <TouchableOpacity
              onPress={() => toggleTodoComplete(item)}
              className={`w-6 h-6 rounded-full border-2 items-center justify-center mr-3 ${
                item.completed
                  ? 'bg-green-500 border-green-500'
                  : 'border-gray-300'
              }`}
            >
              {item.completed && (
                <Ionicons name="checkmark" size={14} color="white" />
              )}
            </TouchableOpacity>
            <Text
              className={`flex-1 font-medium ${
                item.completed
                  ? 'text-gray-500 line-through'
                  : 'text-gray-800'
              }`}
            >
              {item.title}
            </Text>
          </View>

          {item.description && (
            <Text
              className={`text-sm ml-9 ${
                item.completed ? 'text-gray-400' : 'text-gray-600'
              }`}
            >
              {item.description}
            </Text>
          )}

          <View className="flex-row items-center mt-2 ml-9">
            <View
              className={`px-2 py-1 rounded-full mr-2 ${
                item.priority === 'high'
                  ? 'bg-red-100'
                  : item.priority === 'medium'
                  ? 'bg-yellow-100'
                  : 'bg-green-100'
              }`}
            >
              <Text
                className={`text-xs font-medium ${
                  item.priority === 'high'
                    ? 'text-red-700'
                    : item.priority === 'medium'
                    ? 'text-yellow-700'
                    : 'text-green-700'
                }`}
              >
                {item.priority.toUpperCase()}
              </Text>
            </View>

            {item.dueDate && (
              <Text className="text-xs text-gray-500">
                Due: {format(item.dueDate, 'MMM dd, yyyy')}
              </Text>
            )}
          </View>
        </View>

        <TouchableOpacity
          onPress={() => deleteTodo(item.id)}
          className="p-2"
        >
          <Ionicons name="trash-outline" size={20} color="#EF4444" />
        </TouchableOpacity>
      </View>
    </View>
  );

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 justify-center items-center">
        <ActivityIndicator size="large" color="#3B82F6" />
        <Text className="text-gray-600 mt-4">Loading todos...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-white px-6 py-4 border-b border-gray-100">
        <View className="flex-row items-center justify-between mb-4">
          <View>
            <Text className="text-2xl font-bold text-gray-800">
              Hello, {user?.name}!
            </Text>
            <Text className="text-gray-600">
              {stats.pending} pending, {stats.completed} completed
            </Text>
          </View>
          <TouchableOpacity
            onPress={handleLogout}
            className="p-2 bg-gray-100 rounded-lg"
          >
            <Ionicons name="log-out-outline" size={24} color="#6B7280" />
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View className="flex-row items-center bg-gray-50 rounded-xl px-4 py-3 mb-4">
          <Ionicons name="search-outline" size={20} color="#6B7280" />
          <TextInput
            className="flex-1 ml-3 text-gray-800"
            placeholder="Search todos..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color="#6B7280" />
            </TouchableOpacity>
          )}
        </View>

        {/* Filter Buttons */}
        <View className="flex-row space-x-2">
          {(['all', 'pending', 'completed'] as TodoFilter[]).map(filterType => (
            <TouchableOpacity
              key={filterType}
              onPress={() => setFilter(filterType)}
              className={`px-4 py-2 rounded-lg ${
                filter === filterType
                  ? 'bg-blue-500'
                  : 'bg-gray-100'
              }`}
            >
              <Text
                className={`font-medium capitalize ${
                  filter === filterType
                    ? 'text-white'
                    : 'text-gray-600'
                }`}
              >
                {filterType}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Todo List */}
      <FlatList
        data={filteredTodos}
        keyExtractor={item => item.id}
        renderItem={renderTodoItem}
        contentContainerStyle={{ padding: 20 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        ListEmptyComponent={
          <View className="items-center py-20">
            <Ionicons name="checkbox-outline" size={64} color="#D1D5DB" />
            <Text className="text-gray-500 text-lg font-medium mt-4">
              {searchQuery
                ? 'No todos found'
                : filter === 'completed'
                ? 'No completed todos'
                : filter === 'pending'
                ? 'No pending todos'
                : 'No todos yet'}
            </Text>
            <Text className="text-gray-400 text-center mt-2">
              {!searchQuery && filter === 'all' && 'Tap the + button to add your first todo'}
            </Text>
          </View>
        }
      />

      {/* Add Todo Button */}
      <TouchableOpacity
        onPress={() => setShowAddModal(true)}
        className="absolute bottom-6 right-6 bg-blue-500 w-14 h-14 rounded-full items-center justify-center shadow-lg"
      >
        <Ionicons name="add" size={28} color="white" />
      </TouchableOpacity>

      {/* Add Todo Modal */}
      <AddTodoModal
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={(newTodo) => {
          setTodos(prev => [newTodo, ...prev]);
          setShowAddModal(false);
        }}
      />
    </SafeAreaView>
  );
}

// Add Todo Modal Component
function AddTodoModal({
  visible,
  onClose,
  onAdd,
}: {
  visible: boolean;
  onClose: () => void;
  onAdd: (todo: Todo) => void;
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setDueDate(selectedDate);
    }
  };

  const handleAdd = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a title');
      return;
    }

    setIsLoading(true);
    try {
      const response = await todoAPI.createTodo({
        title: title.trim(),
        description: description.trim() || undefined,
        priority,
        dueDate: dueDate ? dueDate.toISOString() : undefined,
      });

      if (response.success && response.data) {
        onAdd(response.data);
        setTitle('');
        setDescription('');
        setPriority('medium');
        setDueDate(null);
      } else {
        Alert.alert('Error', response.error || 'Failed to create todo');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to create todo');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView className="flex-1 bg-white">
        <View className="flex-row items-center justify-between p-6 border-b border-gray-100">
          <TouchableOpacity onPress={onClose}>
            <Text className="text-blue-500 text-lg">Cancel</Text>
          </TouchableOpacity>
          <Text className="text-xl font-semibold">Add Todo</Text>
          <TouchableOpacity
            onPress={handleAdd}
            disabled={isLoading}
            className={isLoading ? 'opacity-50' : ''}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color="#3B82F6" />
            ) : (
              <Text className="text-blue-500 text-lg font-semibold">Add</Text>
            )}
          </TouchableOpacity>
        </View>

        <View className="flex-1 px-6 py-4">
          {/* Title Input */}
          <View className="mb-4">
            <Text className="text-gray-700 font-medium mb-2">Title</Text>
            <TextInput
              className="bg-gray-50 rounded-xl px-4 py-3 border border-gray-200 text-gray-800"
              placeholder="Enter todo title"
              value={title}
              onChangeText={setTitle}
              multiline
            />
          </View>

          {/* Description Input */}
          <View className="mb-4">
            <Text className="text-gray-700 font-medium mb-2">Description (Optional)</Text>
            <TextInput
              className="bg-gray-50 rounded-xl px-4 py-3 border border-gray-200 text-gray-800 h-20"
              placeholder="Enter description"
              value={description}
              onChangeText={setDescription}
              multiline
              textAlignVertical="top"
            />
          </View>

          {/* Priority Selection */}
          <View className="mb-4">
            <Text className="text-gray-700 font-medium mb-2">Priority</Text>
            <View className="flex-row space-x-3">
              {(['low', 'medium', 'high'] as const).map(p => (
                <TouchableOpacity
                  key={p}
                  onPress={() => setPriority(p)}
                  className={`flex-1 py-3 rounded-xl border items-center ${
                    priority === p
                      ? p === 'high'
                        ? 'bg-red-500 border-red-500'
                        : p === 'medium'
                        ? 'bg-yellow-500 border-yellow-500'
                        : 'bg-green-500 border-green-500'
                      : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <Text
                    className={`font-medium capitalize ${
                      priority === p ? 'text-white' : 'text-gray-600'
                    }`}
                  >
                    {p}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Due Date Picker */}
          <View className="mb-4">
            <Text className="text-gray-700 font-medium mb-2">Due Date (Optional)</Text>
            <TouchableOpacity
              onPress={() => setShowDatePicker(true)}
              className="bg-gray-50 rounded-xl px-4 py-3 border border-gray-200 flex-row items-center justify-between"
            >
              <Text className={`text-gray-800 ${!dueDate ? 'opacity-50' : ''}`}>
                {dueDate ? format(dueDate, 'MMM dd, yyyy') : 'Select due date'}
              </Text>
              <Ionicons name="calendar-outline" size={20} color="#6B7280" />
            </TouchableOpacity>
            {dueDate && (
              <TouchableOpacity
                onPress={() => setDueDate(null)}
                className="mt-2 flex-row items-center justify-center"
              >
                <Ionicons name="close-circle" size={16} color="#EF4444" />
                <Text className="text-red-500 text-sm ml-1">Clear date</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Date Picker Modal */}
          {showDatePicker && (
            <DateTimePicker
              value={dueDate || new Date()}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={handleDateChange}
              minimumDate={new Date()}
            />
          )}
        </View>
      </SafeAreaView>
    </Modal>
  );
}