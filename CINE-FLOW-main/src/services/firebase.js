import { getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// configuration - ensure no undefined values
const firebaseConfig = {
    apiKey: "AIzaSyAUAx02xqJkGFWfKbG8EMzzvqNR31y8Wh4",
    authDomain: "cine-d862c.firebaseapp.com",
    projectId: "cine-d862c",
    storageBucket: "cine-d862c.firebasestorage.app",
    messagingSenderId: "903936694662",
    appId: "1:903936694662:web:dd8e92bdb1b56ca8fc3407",
    measurementId: "G-P59EJCH116"
};

let app;
if (!getApps().length) {
    app = initializeApp(firebaseConfig);
    console.log('Firebase Init Success', firebaseConfig);
} else {
    app = getApps()[0];
    console.log('Firebase Init Reused');
}

export const auth = getAuth(app);
console.log('Auth Instance:', auth);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;