import { Client, Databases, ID, Query } from "appwrite";

const ENDPOINT = import.meta.env.VITE_APPWRITE_ENDPOINT;
const PROJECT_ID = import.meta.env.VITE_APPWRITE_PROJECT_ID;
const DATABASE_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID;
const COLLECTION_ID = import.meta.env.VITE_APPWRITE_COLLECTION_ID;

const isAppwriteConfigured = Boolean(
    ENDPOINT && PROJECT_ID && DATABASE_ID && COLLECTION_ID
);

const database = isAppwriteConfigured
    ? new Databases(new Client().setEndpoint(ENDPOINT).setProject(PROJECT_ID))
    : null;

export const updateSearchCount = async (searchTerm, anime) => {
    if (!database) return;

    try {
        const result = await database.listDocuments(DATABASE_ID, COLLECTION_ID, [
            Query.equal('searchTerm', searchTerm)
        ]);

        if (result.documents.length > 0) {
            const doc = result.documents[0];

            await database.updateDocument(DATABASE_ID, COLLECTION_ID, doc.$id, {
                count: doc.count + 1,
            });
        } else {
            await database.createDocument(DATABASE_ID, COLLECTION_ID, ID.unique(), {
                searchTerm,
                count: 1,
                movie_id: anime.mal_id,
                poster_url: anime.images?.jpg?.large_image_url || 'https://placehold.co/400x600?text=No+Image',
            });
        }
    } catch (error) {
        console.error(error);
    }
};

export const getTrendingMovies = async() => {
    if (!database) return [];

    try{
        const result = await database.listDocuments(DATABASE_ID,COLLECTION_ID,[
            Query.limit(5),
            Query.orderDesc("count")
        ])

        return result.documents;
    }catch(error){
        console.error(error);
        return [];
    }
}