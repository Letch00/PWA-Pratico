import { createBrowserRouter, RouterProvider } from "react-router-dom";
import styles from "./App.module.scss";
import HomePage from "./components/HomePage";
import UserPage from "./components/UserPage";
import AdminPage from "./components/AdminPage";
import ProtectedRoute from "./components/ProtectRoute";
import Route from "./components/route";
import Shop from "./components/shop";
import { UsersProvider } from "./contexts/UsersProvider";
import { TabProvider } from "./components/AdminPage/contexts";
import { ToastContainer } from "react-toastify";
import { ThemeProvider } from "./contexts/ThemeProvider";
import LoginForm from "./components/LoginForm";
import Museum from "./components/museum";
import Ratings from "./components/ratings"
import Profile from "./components/profile";
import PointOfInterest from "./components/pointOfInterest"

function App() {
  const router = createBrowserRouter([
    {
      path: "/",
      element: <HomePage />,
    },
    {
      path: "/admin",
      element: (
        <ProtectedRoute>
          <TabProvider>
            <AdminPage />
          </TabProvider>
        </ProtectedRoute>
      ),
    },
    {
      path: "/user",
      element: <UserPage />,
    },
    {
      path: "/routes",
      element: <Route />,
    },
    {
      path: "/shop",
      element: <Shop />,
    },
    {
      path: "/login",
      element: <LoginForm title="Login" role="user" />,
    },
    {
      path: "/museum",
      element: <Museum />,
    },
    {
      path: "/ratings",
      element: <Ratings />
    },
    {
      path: "/profile",
      element: <Profile />
    },
    {
      path:"/pointsOfInterest",
      element: <PointOfInterest/>
    }
  ]);

  return (
    <div className={styles.App}>
      <ThemeProvider>
        <ToastContainer />
        <UsersProvider>
          <RouterProvider router={router} />
        </UsersProvider>
      </ThemeProvider>
    </div>
  );
}

export default App;