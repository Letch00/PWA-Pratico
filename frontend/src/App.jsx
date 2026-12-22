import { createBrowserRouter, RouterProvider } from "react-router-dom";
import styles from "./App.module.scss";
import HomePage from "./components/HomePage";
import ManagePage from "./components/AdminPage/components/Manage/managePage";
import ProtectedRoute from "./components/ProtectRoute";
import Route from "./components/route";
import Shop from "./components/shop";
import { UsersProvider } from "./contexts/UsersProvider";
import { ToastContainer } from "react-toastify";
import { ThemeProvider } from "./contexts/ThemeProvider";
import LoginForm from "./components/LoginForm";
import Museum from "./components/museum";
import Ratings from "./components/ratings"
import Profile from "./components/profile";
import PointOfInterest from "./components/pointOfInterest"
import SideBar from "./components/AdminPage/components/Manage/sidebar/sidebar";
import PointOfInterestEdit from "./components/AdminPage/components/pointOfInterest/edit"
import PointOfInterestAdmin from "./components/AdminPage/components/pointOfInterest/index"
import RoomAdmin from "./components/AdminPage/components/room";
import RoomEdit from "./components/AdminPage/components/room/edit";
<<<<<<< HEAD
import RegisterPage from "./components/RegisterPage";
=======
import PointOfInterestCreate from "./components/AdminPage/components/pointOfInterest/create";
import PointOfInterestDetails from "./components/pointOfInterest/detail";

>>>>>>> salvarAlteracoesFRONT

function App() {
  const router = createBrowserRouter([
    {
      path: "/",
      element: <HomePage />,
    },
    {
      path: "/admin",
      element: (
        <ProtectedRoute roles={["admin", "gestor"]}>
          <SideBar />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <ManagePage /> },
        { path: "points", element: <PointOfInterestAdmin /> },
        { path: "points/new", element: <PointOfInterestCreate /> },
        { path: "pontos/:pointId", element: <PointOfInterestEdit /> },
        { path: "rooms", element: <RoomAdmin /> },
        { path: "rooms/:roomId", element: <RoomEdit /> },

      ],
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
      path: "/registar",
      element: <RegisterPage />,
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
<<<<<<< HEAD
    {
      path: "/pointsOfInterest",
      element: <PointOfInterest />
    }

=======
{
  path: "/pointsOfInterest",
  element: <PointOfInterest />
},
{
  path: "/pointsOfInterest/:pointId",
  element: <PointOfInterestDetails />
}
>>>>>>> salvarAlteracoesFRONT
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