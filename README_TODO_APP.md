# Todo App Configuration

## Appwrite Setup Instructions

### 1. Update your Appwrite configuration
In `lib/appwrite.ts`, make sure you have the correct database ID:

```typescript
const APPWRITE_DATABASE_ID = 'YOUR_ACTUAL_DATABASE_ID';
```

Replace `YOUR_ACTUAL_DATABASE_ID` with the database ID from your Appwrite console.

### 2. Your current configuration:
- **Endpoint**: https://fra.cloud.appwrite.io/v1
- **Project ID**: 68c2ea80001aec96db3f
- **Database ID**: todo_app_db (update this if different)

### 3. Required Collections and Attributes

#### Collection: `todos`
Create a collection named `todos` with these attributes:

| Attribute | Type | Required | Size/Options | Default |
|-----------|------|----------|--------------|---------|
| title | String | Yes | 255 | - |
| description | String | No | 1000 | - |
| completed | Boolean | Yes | - | false |
| priority | Enum | Yes | low, medium, high | medium |
| dueDate | DateTime | No | - | - |
| userId | String | Yes | 50 | - |
| createdAt | DateTime | Yes | - | - |
| updatedAt | DateTime | Yes | - | - |

### 4. Permissions Set
✅ create("users")
✅ read("users", "userId:$userId")
✅ update("users", "userId:$userId")
✅ delete("users", "userId:$userId")

### 5. Authentication
✅ Email/Password authentication enabled

## App Features Completed

### ✅ Authentication System
- User registration with validation
- User login with secure password handling
- Logout functionality
- Persistent authentication state

### ✅ Todo Management
- Create todos with title, description, priority, and due date
- Mark todos as complete/incomplete
- Delete todos with confirmation
- Edit todo status

### ✅ Filtering & Search
- Filter by: All, Pending, Completed
- Search todos by title and description
- Real-time filtering and search

### ✅ UI/UX Features
- Beautiful, modern design with Tailwind CSS
- Loading states and error handling
- Pull-to-refresh functionality
- Empty states with helpful messages
- Responsive design for different screen sizes

### ✅ Security
- Row Level Security (RLS) ensures users only see their own todos
- Secure token management with expo-secure-store
- Input validation and sanitization

## How to Run the App

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Update Appwrite configuration**:
   - Go to your Appwrite console
   - Find your database ID
   - Update `APPWRITE_DATABASE_ID` in `lib/appwrite.ts`

3. **Start the development server**:
   ```bash
   npm start
   ```

4. **Test the app**:
   - Register a new account
   - Create some todos
   - Test filtering and search
   - Try logging out and back in

## Troubleshooting

### If you get authentication errors:
1. Check that your project ID is correct
2. Ensure authentication is enabled in Appwrite console
3. Verify your permissions are set correctly

### If todos don't appear:
1. Check your database ID is correct
2. Verify the collection name is exactly `todos`
3. Ensure all attributes are created with correct types
4. Check that permissions include the userId condition

### If the app crashes:
1. Check the terminal for error messages
2. Ensure all dependencies are installed
3. Restart the development server

## App Structure

```
app/
├── _layout.tsx          # Root layout with AuthProvider
├── index.tsx            # Authentication redirect logic
├── login.tsx            # Login screen
├── register.tsx         # Registration screen
└── todos.tsx            # Main todo management screen

contexts/
└── AuthContext.tsx      # Authentication state management

lib/
├── appwrite.ts          # Appwrite client configuration
└── api.ts               # API functions for auth and todos

types/
└── index.ts             # TypeScript type definitions
```

Enjoy your new todo app! 🎉