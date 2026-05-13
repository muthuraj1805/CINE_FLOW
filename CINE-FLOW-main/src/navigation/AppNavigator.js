import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';

import { useAuth } from '../context/AuthContext';

// Auth Screens
import LoginScreen from '../screens/auth/LoginScreen';
import RoleSelectionScreen from '../screens/auth/RoleSelectionScreen';
import SignupScreen from '../screens/auth/SignupScreen';

// Main Tabs
import MainTabs from './MainTabs';

// Other Screens
import AIChatScreen from '../screens/AIChatScreen';
import ChatScreen from '../screens/ChatScreen';
import CommentScreen from '../screens/CommentScreen';
import CreateWorkScreen from '../screens/CreateWorkScreen';
import CreateProjectWizard from '../screens/director/CreateProjectWizard';
import CreateTaskScreen from '../screens/director/CreateTaskScreen';
import PhaseSelectionScreen from '../screens/director/PhaseSelectionScreen';
import ReviewSubmissionsScreen from '../screens/director/ReviewSubmissionsScreen';
import TaskCreationScreen from '../screens/director/TaskCreationScreen';
import TeamSelectionScreen from '../screens/director/TeamSelectionScreen';
import EditProfileScreen from '../screens/EditProfileScreen';
import MyTasksScreen from '../screens/member/MyTasksScreen';
import TaskDetailScreen from '../screens/member/TaskDetailScreen';
import MessengerListScreen from '../screens/MessengerListScreen';
import NewConversationScreen from '../screens/NewConversationScreen';
import ProjectDetailsScreen from '../screens/ProjectDetailsScreen';
import ProjectEntryScreen from '../screens/ProjectEntryScreen';

const Stack = createStackNavigator();

export default function AppNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: '#000', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color="#8b5cf6" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: '#0f0f0f' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: 'bold' },
        }}
      >
        {!user ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Signup" component={SignupScreen} options={{ title: 'Sign Up' }} />
          </>
        ) : !user.role ? (
          <Stack.Screen
            name="RoleSelection"
            component={RoleSelectionScreen}
            options={{ headerShown: false, gestureEnabled: false }}
          />
        ) : (
          <>
            <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
            <Stack.Screen name="CreateTask" component={CreateTaskScreen} options={{ title: 'Create Task' }} />
            <Stack.Screen name="ReviewSubmissions" component={ReviewSubmissionsScreen} options={{ title: 'Review Submissions' }} />
            <Stack.Screen name="MyTasks" component={MyTasksScreen} options={{ title: 'My Tasks' }} />
            <Stack.Screen name="TaskDetail" component={TaskDetailScreen} options={{ title: 'Task Detail' }} />
            <Stack.Screen name="ProjectAssistant" component={AIChatScreen} options={{ title: 'AI Assistant' }} />
            <Stack.Screen name="ProjectDetails" component={ProjectDetailsScreen} options={{ title: 'Project Details' }} />
            <Stack.Screen name="MessengerList" component={MessengerListScreen} options={{ title: 'Messages' }} />
            <Stack.Screen name="Chat" component={ChatScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Comment" component={CommentScreen} options={{ headerShown: false }} />
            <Stack.Screen name="NewConversation" component={NewConversationScreen} options={{ headerShown: false }} />
            <Stack.Screen name="ProjectEntry" component={ProjectEntryScreen} options={{ title: 'Start Production' }} />
            <Stack.Screen name="CreateProjectWizard" component={CreateProjectWizard} options={{ title: 'New Project' }} />
            <Stack.Screen name="PhaseSelection" component={PhaseSelectionScreen} options={{ title: 'Select Phase' }} />
            <Stack.Screen name="TeamSelection" component={TeamSelectionScreen} options={{ title: 'Select Team' }} />
            <Stack.Screen name="TaskCreation" component={TaskCreationScreen} options={{ title: 'Create Task' }} />
            <Stack.Screen name="CreateWork" component={CreateWorkScreen} options={{ title: 'Create Work' }} />
            <Stack.Screen name="EditProfile" component={EditProfileScreen} options={{ title: 'Edit Profile' }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}