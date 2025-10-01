import { Query } from 'appwrite';
import * as SecureStore from 'expo-secure-store';
import {
  ApiResponse,
  AuthResponse,
  AuthUser,
  CreateTodoRequest,
  LoginRequest,
  RegisterRequest,
  Todo,
  UpdateTodoRequest
} from '../types';
import { account, COLLECTIONS, DATABASE_ID, databases, ID } from './appwrite';

// Token management
const USER_KEY = 'user_data';

export const tokenManager = {
  async setUser(user: AuthUser): Promise<void> {
    await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
  },

  async getUser(): Promise<AuthUser | null> {
    const userData = await SecureStore.getItemAsync(USER_KEY);
    return userData ? JSON.parse(userData) : null;
  },

  async removeUser(): Promise<void> {
    await SecureStore.deleteItemAsync(USER_KEY);
  },
};

// Authentication API
export const authAPI = {
  // Helper function to test connection
  async testConnection(): Promise<ApiResponse<any>> {
    try {
      const health = await account.get();
      return { success: true, data: health };
    } catch (error: any) {
      console.log('Connection test failed:', error);
      return { success: false, error: error.message };
    }
  },

  async register(data: RegisterRequest): Promise<ApiResponse<AuthResponse>> {
    try {
      const normalizedEmail = data.email.toLowerCase().trim();
      console.log('Registering user with email:', normalizedEmail);
      
      // Create account with Appwrite
      const user = await account.create(
        ID.unique(),
        normalizedEmail,
        data.password,
        data.name
      );

      // Create session (login)
      const session = await account.createEmailPasswordSession(
        normalizedEmail,
        data.password
      );

      const authUser: AuthUser = {
        id: user.$id,
        email: user.email,
        name: user.name,
      };

      const authResponse: AuthResponse = {
        user: authUser,
        accessToken: session.$id,
        refreshToken: session.$id, // Appwrite handles session refresh automatically
      };

      await tokenManager.setUser(authUser);

      return { success: true, data: authResponse };
    } catch (error: any) {
      return { 
        success: false, 
        error: error.message || 'Registration failed' 
      };
    }
  },

  async login(data: LoginRequest): Promise<ApiResponse<AuthResponse>> {
    try {
      const normalizedEmail = data.email.toLowerCase().trim();
      console.log('Attempting login with:', { email: normalizedEmail });
      
      // Create session
      const session = await account.createEmailPasswordSession(
        normalizedEmail,
        data.password
      );
      
      console.log('Session created successfully:', session.$id);

      // Get user data
      const user = await account.get();
      
      console.log('User data retrieved:', { id: user.$id, email: user.email, name: user.name });

      const authUser: AuthUser = {
        id: user.$id,
        email: user.email,
        name: user.name,
      };

      const authResponse: AuthResponse = {
        user: authUser,
        accessToken: session.$id,
        refreshToken: session.$id,
      };

      await tokenManager.setUser(authUser);

      return { success: true, data: authResponse };
    } catch (error: any) {
      console.error('Login error:', error);
      console.error('Error details:', {
        message: error.message,
        code: error.code,
        type: error.type,
        response: error.response
      });
      
      return { 
        success: false, 
        error: error.message || 'Login failed' 
      };
    }
  },

  async logout(): Promise<ApiResponse<void>> {
    try {
      await account.deleteSession('current');
      await tokenManager.removeUser();
      return { success: true };
    } catch (error: any) {
      // Even if logout fails on server, clear local data
      await tokenManager.removeUser();
      return { success: true };
    }
  },

  async getCurrentUser(): Promise<ApiResponse<AuthUser>> {
    try {
      const user = await account.get();
      
      const authUser: AuthUser = {
        id: user.$id,
        email: user.email,
        name: user.name,
      };

      await tokenManager.setUser(authUser);
      return { success: true, data: authUser };
    } catch (error: any) {
      return { 
        success: false, 
        error: error.message || 'Not authenticated' 
      };
    }
  },
};

// Todo API
export const todoAPI = {
  async getTodos(): Promise<ApiResponse<Todo[]>> {
    try {
      const user = await account.get();
      
      const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTIONS.TODOS,
        [
          Query.equal('userId', user.$id),
          Query.orderDesc('createdAt'),
        ]
      );

      const todos: Todo[] = response.documents.map((doc: any) => ({
        id: doc.$id,
        title: doc.title,
        description: doc.description,
        completed: doc.completed,
        priority: doc.priority,
        dueDate: doc.dueDate ? new Date(doc.dueDate) : undefined,
        createdAt: new Date(doc.createdAt),
        updatedAt: new Date(doc.updatedAt),
        userId: doc.userId,
      }));

      return { success: true, data: todos };
    } catch (error: any) {
      return { 
        success: false, 
        error: error.message || 'Failed to fetch todos' 
      };
    }
  },

  async createTodo(data: CreateTodoRequest): Promise<ApiResponse<Todo>> {
    try {
      const user = await account.get();
      const now = new Date().toISOString();
      
      const document = await databases.createDocument(
        DATABASE_ID,
        COLLECTIONS.TODOS,
        ID.unique(),
        {
          title: data.title,
          description: data.description || '',
          completed: false,
          priority: data.priority,
          dueDate: data.dueDate,
          userId: user.$id,
          createdAt: now,
          updatedAt: now,
        }
      );

      const todo: Todo = {
        id: document.$id,
        title: document.title,
        description: document.description,
        completed: document.completed,
        priority: document.priority,
        dueDate: document.dueDate ? new Date(document.dueDate) : undefined,
        createdAt: new Date(document.createdAt),
        updatedAt: new Date(document.updatedAt),
        userId: document.userId,
      };

      return { success: true, data: todo };
    } catch (error: any) {
      return { 
        success: false, 
        error: error.message || 'Failed to create todo' 
      };
    }
  },

  async updateTodo(id: string, data: UpdateTodoRequest): Promise<ApiResponse<Todo>> {
    try {
      const updateData: any = {
        updatedAt: new Date().toISOString(),
      };
      
      if (data.title !== undefined) updateData.title = data.title;
      if (data.description !== undefined) updateData.description = data.description;
      if (data.completed !== undefined) updateData.completed = data.completed;
      if (data.priority !== undefined) updateData.priority = data.priority;
      if (data.dueDate !== undefined) updateData.dueDate = data.dueDate;

      const document = await databases.updateDocument(
        DATABASE_ID,
        COLLECTIONS.TODOS,
        id,
        updateData
      );

      const todo: Todo = {
        id: document.$id,
        title: document.title,
        description: document.description,
        completed: document.completed,
        priority: document.priority,
        dueDate: document.dueDate ? new Date(document.dueDate) : undefined,
        createdAt: new Date(document.createdAt),
        updatedAt: new Date(document.updatedAt),
        userId: document.userId,
      };

      return { success: true, data: todo };
    } catch (error: any) {
      return { 
        success: false, 
        error: error.message || 'Failed to update todo' 
      };
    }
  },

  async deleteTodo(id: string): Promise<ApiResponse<void>> {
    try {
      await databases.deleteDocument(
        DATABASE_ID,
        COLLECTIONS.TODOS,
        id
      );

      return { success: true };
    } catch (error: any) {
      return { 
        success: false, 
        error: error.message || 'Failed to delete todo' 
      };
    }
  },
};