import { Account, Client, Databases, ID } from 'appwrite';

// Replace these with your actual Appwrite project credentials
// You can get these from your Appwrite console
const APPWRITE_ENDPOINT = 'https://fra.cloud.appwrite.io/v1'; // Or your self-hosted endpoint
const APPWRITE_PROJECT_ID = '68c2ea80001aec96db3f';
const APPWRITE_DATABASE_ID = '68dcdc6d000089ec526a';

export const client = new Client()
  .setEndpoint(APPWRITE_ENDPOINT)
  .setProject(APPWRITE_PROJECT_ID);

export const account = new Account(client);
export const databases = new Databases(client);

// Collection IDs - Create these in your Appwrite console
export const COLLECTIONS = {
  TODOS: 'todos',
};

// Export database ID for use in API calls
export const DATABASE_ID = APPWRITE_DATABASE_ID;

// Database and Collection setup instructions:
/*
1. Create a new database in your Appwrite console
2. Create a "todos" collection with the following attributes:
   - title (string, required, size: 255)
   - description (string, optional, size: 1000)
   - completed (boolean, required, default: false)
   - priority (enum, required, elements: ['low', 'medium', 'high'], default: 'medium')
   - dueDate (datetime, optional)
   - userId (string, required, size: 50)
   - createdAt (datetime, required)
   - updatedAt (datetime, required)

3. Set up permissions:
   - Create role: users
   - Permissions for todos collection:
     - Create: users
     - Read: users (with rule: userId equal to $userId)
     - Update: users (with rule: userId equal to $userId)
     - Delete: users (with rule: userId equal to $userId)

4. Create indexes for better performance:
   - Index on userId
   - Index on completed
   - Index on createdAt
   - Index on dueDate
*/

export { ID };

