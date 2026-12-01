import { createBrowserRouter, RouterProvider } from "react-router-dom";
import styles from "./App.module.scss";
import HomePage from "./components/HomePage";
import UserPage from "./components/UserPage";
import AdminPage from "./components/AdminPage";
import ProtectedRoute from "./components/ProtectRoute";
import Route from "./components/route";
import { UsersProvider } from "./contexts/UsersProvider";
import { TabProvider } from "./components/AdminPage/contexts";
import { ToastContainer } from "react-toastify";
import { ThemeProvider } from "./contexts/ThemeProvider";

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
      path: "/route",
      element: <Route />,
    },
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