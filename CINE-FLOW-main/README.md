# CineFlow

CineFlow is a comprehensive mobile application designed to streamline the filmmaking workflow, managing tasks, team selection, messaging, and project phases.

## � Study Guide: Technologies Used in this Project

This section breaks down the technologies used in this project, explaining what they are and their specific role. The architecture is primarily divided into a **Frontend** (what the user sees and interacts with) and a **Backend-as-a-Service** (where data offline and online are processed).

### 🎨 Frontend (Client-side)
The frontend is the mobile application installed on the user's device. It handles the user interface, navigation, animations, and local state.

*   **React Native (v0.81.5):** The core framework. It allows us to build native mobile apps for both iOS and Android using JavaScript and React. Instead of writing separate code for iOS (Swift) and Android (Kotlin), we write it once in React Native.
*   **Expo (v54):** A powerful toolchain built on top of React Native. It drastically simplifies development by providing instant previews, easy access to device hardware (camera, file picker, etc.), and streamlined build processes without needing to configure Xcode or Android Studio directly.
*   **TypeScript:** A strongly typed programming language that builds on JavaScript. It helps catch errors early during development by ensuring variables and functions use the correct data types, which is crucial for a large application.
*   **React Navigation (v7):** The standard routing library for React Native. It handles moving between different screens (e.g., from Home to Profile). We use:
    *   *Stack Navigation:* For pushing new screens over old ones (like opening a specific chat).
    *   *Bottom Tabs:* For the main menu at the bottom of the screen.
*   **NativeWind & Tailwind CSS:** A styling engine. It allows us to apply styles using generic utility classes (like `bg-blue-500` or `p-4`) directly in our components, making UI development much faster and consistent.
*   **Moti & React Native Reanimated:** Libraries used for implementing smooth, 60fps animations and transitions (like the expanding messaging bubble) without slowing down the app's main JavaScript thread.
*   **React Native Paper:** A collection of customizable and production-ready components that follow Google's Material Design guidelines.

### ⚙️ Backend (Server-side & Cloud Services)
Instead of building a traditional custom server (using Node.js/Express or Python/Django) and hosting a database manually, this project utilizes **BaaS (Backend-as-a-Service)**. The primary BaaS provider used here is **Google Firebase**. This means Firebase acts as our backend.

*   **Firebase Authentication:** Handles user logins and sign-ups. It securely stores passwords and manages user sessions, ensuring that only logged-in and authorized users can access certain parts of the app.
*   **Firebase Cloud Firestore:** A NoSQL cloud database. Unlike traditional SQL databases (which use rigid tables and rows), Firestore stores data in flexible, JSON-like "documents" organized into "collections". It is used to store:
    *   User profile data (name, bio, role, profile picture URL)
    *   Chat messages and ongoing conversations
    *   Project details, team assignments, and workflow tasks
    It synchronizes this data in real-time across all connected devices so users see updates instantly.
*   **Firebase Cloud Storage:** This is used for storing physical files and media. When a user uploads a new profile picture or attaches a document/image to a task or message, the actual file goes into Cloud Storage, and a secure download URL is saved in the Firestore database.
*   **Axios:** A library used to make HTTP network requests from the app to external APIs.
*   **Hugging Face API:** An external AI service integrated into the app (via Axios) to provide intelligent features and automated assistance to the users (e.g., generating scripts or analyzing concepts).

---

## 🚀 How to Run the Project Locally

1. **Install dependencies:**
   Make sure you have Node.js installed. Run the following command in the project root:
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npx expo start
   ```

3. **Open the app:**
   In the output terminal, you will see a QR code.
   *   **Physical Device:** Download the "Expo Go" app on your iPhone or Android, and scan the QR code.
   *   **Emulator:** Press `a` to open on an Android Emulator, or `i` to open on an iOS Simulator.

---

## 📁 Detailed Project Architecture & File Structure

This section outlines the organization of code in this project, useful for understanding where specific functionality lives.

```text
CINEFLOW-main/
│
├── App.js                   # Application entry point. Wraps the app with Context Providers (AuthContext).
├── app.json                 # Core Expo configuration (app name, icon, splash screen, orientation, etc.)
├── babel.config.js          # Babel config. Includes 'react-native-dotenv' & 'react-native-reanimated/plugin'.
├── package.json             # Project dependencies and script commands.
├── tailwind.config.js       # Configuration for NativeWind/Tailwind styling utility classes.
│
├── app/                     # Expo File-Based Routing (if utilizing Expo Router)
│   ├── _layout.tsx          # Main layout wrapper for the routing system.
│   ├── modal.tsx            # A global modal screen accessible through the router.
│   └── (tabs)/              # Defines the bottom tab navigation structure.
│
├── assets/                  # Static assets such as images and fonts.
│   ├── images/
│   │   ├── icon.png         # Main app icon.
│   │   └── splash-icon.png  # Image displayed during the initial app load.
│
├── src/                     # Main source code directory (where most custom logic lives).
│   │
│   ├── components/          # Reusable UI components used across different screens.
│   │   ├── Button.js        # A standardized custom button component.
│   │   ├── Input.js         # A customized text input field component.
│   │   ├── Card.js          # Container for displaying grouped information (e.g. project cards).
│   │   └── TopMenu.js       # Reusable header/navigation menu.
│   │
│   ├── context/             # Global State Management using React Context API.
│   │   └── AuthContext.js   # Manages the user's authentication state globally (logged in vs logged out).
│   │
│   ├── navigation/          # React Navigation setup and configurations.
│   │   ├── AppNavigator.js  # The root stack navigator handling the entire flow of the app.
│   │   └── MainTabs.js      # Configuration for the main Bottom Tab navigator.
│   │
│   ├── screens/             # The individual screens/pages of the application.
│   │   ├── auth/            # Screens related to onboarding.
│   │   │   ├── LoginScreen.js
│   │   │   ├── SignupScreen.js
│   │   │   └── RoleSelectionScreen.js
│   │   │
│   │   ├── director/        # Screens specific to users with the 'Director' role.
│   │   │   ├── CreateProjectWizard.js
│   │   │   ├── TeamSelectionScreen.js
│   │   │   ├── TaskCreationScreen.js
│   │   │   └── ReviewSubmissionsScreen.js
│   │   │
│   │   ├── member/          # Screens specific to crew members.
│   │   │   ├── MyTasksScreen.js
│   │   │   └── TaskDetailScreen.js
│   │   │
│   │   └── (General Screens)
│   │       ├── ProfileScreen.tsx        # User profile display and settings.
│   │       ├── EditProfileScreen.js     # Editing profile details (bio, picture).
│   │       ├── ExploreScreen.js         # Main home feed for discovering content.
│   │       ├── ChatScreen.js            # Individual 1-on-1 or group messaging interface.
│   │       ├── MessengerListScreen.js   # List of all active conversations.
│   │       ├── ProjectDetailsScreen.js  # Viewing the details and roadmap of a specific project.
│   │       └── AIChatScreen.js          # Interface for querying the Hugging Face AI assistant.
│   │
│   └── services/            # Logic for interacting with external services and APIs (Abstracted).
│       ├── firebase.js      # Initialization of the Firebase app and connection configuration.
│       ├── firestore.js     # Helper functions for reading/writing to the Firestore database.
│       ├── authService.js   # Functions for logging in, signing up, and signing out.
│       ├── storage.js       # Functions for uploading media/files to Firebase Storage.
│       ├── messengerService.js # Dedicated service handling chat messages logic.
│       └── aiService.js     # Functions for communicating with the external Hugging Face APIs.
```

