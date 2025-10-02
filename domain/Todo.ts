// Domain Layer: Todo model and business logic
export interface Todo {
	id: string;
	title: string;
	description?: string;
	completed: boolean;
	priority: 'low' | 'medium' | 'high';
	dueDate?: Date;
	createdAt: Date;
	updatedAt: Date;
	userId: string;
}

export interface CreateTodoRequest {
	title: string;
	description?: string;
	priority: 'low' | 'medium' | 'high';
	dueDate?: string;
}

export interface UpdateTodoRequest {
	title?: string;
	description?: string;
	completed?: boolean;
	priority?: 'low' | 'medium' | 'high';
	dueDate?: string;
}

export interface LoginRequest {
	email: string;
	password: string;
}

export interface RegisterRequest {
	name: string;
	email: string;
	password: string;
}

export interface AuthUser {
	id: string;
	email: string;
	name: string;
}

export interface AuthResponse {
	user: AuthUser;
	accessToken: string;
	refreshToken: string;
}

export type TodoFilter = 'all' | 'completed' | 'pending';
export type SortBy = 'created' | 'dueDate' | 'priority' | 'title';
export type SortOrder = 'asc' | 'desc';

export interface ApiResponse<T> {
	success: boolean;
	data?: T;
	error?: string;
	message?: string;
}

export interface AuthState {
	user: AuthUser | null;
	isLoading: boolean;
	isAuthenticated: boolean;
}

export interface TodoState {
	todos: Todo[];
	isLoading: boolean;
	error: string | null;
	filter: TodoFilter;
	searchQuery: string;
	sortBy: SortBy;
	sortOrder: SortOrder;
}
