import { Account, Client, Databases, ID } from 'appwrite';

const APPWRITE_ENDPOINT = 'https://fra.cloud.appwrite.io/v1';
const APPWRITE_PROJECT_ID = '68c2ea80001aec96db3f';
const APPWRITE_DATABASE_ID = '68dcdc6d000089ec526a';

export const client = new Client()
	.setEndpoint(APPWRITE_ENDPOINT)
	.setProject(APPWRITE_PROJECT_ID);

export const account = new Account(client);
export const databases = new Databases(client);

export const COLLECTIONS = {
	TODOS: 'todos',
};

export const DATABASE_ID = APPWRITE_DATABASE_ID;
export { ID };

