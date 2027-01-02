import { createBrowserRouter, RouterProvider } from "react-router-dom";
import styles from "./App.module.scss";
import HomePage from "./components/HomePage";
import ManagePage from "./components/AdminPage/components/Manage/dashBoard";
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
import Rooms from "./components/room";
import RegisterPage from "./components/RegisterPage";
import PointOfInterestCreate from "./components/AdminPage/components/pointOfInterest/create";
import PointOfInterestDetails from "./components/pointOfInterest/detail";
import RouteDetail from "./components/route/detail";
import RouteAdmin from "./components/AdminPage/components/route";
import RouteEdit from "./components/AdminPage/components/route/edit";
import ShopAdmin from "./components/AdminPage/components/shop";
import ShopEdit from "./components/AdminPage/components/shop/edit";
import UsersAdmin from "./components/AdminPage/components/users"
import RatingsAdmin from "./components/AdminPage/components/ratings";
import CustomRoute from "./components/route/custom";
import Challenges from "./components/challenge";
import Cart from "./components/cart";
import StockNotifications from "./components/stockNotifications";
import RoomDetail from "./components/room/detail";
import Orders from "./components/orders";
import Messages from "./components/messages";
import MessagesAdmin from "./components/AdminPage/components/messages";
import ChallengesAdmin from "./components/AdminPage/components/challenges";
import ChatNotifications from "./components/chatNotifications";


const TEAM = ["admin", "gestor", "utilizador"];
const MANAGERS = ["admin", "gestor"];

// páginas do backoffice que o perfil Utilizador não pode abrir
const managersOnly = (page) => <ProtectedRoute roles={MANAGERS}>{page}</ProtectedRoute>;

function App() {
    const router = createBrowserRouter([
        {
            path: "/",
            element: <HomePage />,
        },
        {
            path: "/admin",
            element: (
                <ProtectedRoute roles={TEAM}>
                    <SideBar />
                </ProtectedRoute>
            ),
            children: [
                // Apenas Admin e Gestor veem o dashboard com indicadores e satisfação
                { index: true, element: managersOnly(<ManagePage />) },

                // Utilizador PODE aceder para criar e editar em rascunho
                { path: "points", element: <PointOfInterestAdmin /> },
                { path: "points/new", element: <PointOfInterestCreate /> },
                { path: "pontos/:pointId", element: <PointOfInterestEdit /> },
                { path: "rooms", element: <RoomAdmin /> },
                { path: "rooms/:roomId", element: <RoomEdit /> },
                { path: "route", element: <RouteAdmin /> },
                { path: "route/:routeId", element: <RouteEdit /> },
                { path: "challenges", element: <ChallengesAdmin /> },
                { path: "mensagens", element: <MessagesAdmin /> },

                // Reservado a perfis superiores (Admin e Gestor)
                { path: "rating", element: managersOnly(<RatingsAdmin />) },
                { path: "shop", element: managersOnly(<ShopAdmin />) },
                { path: "shop/:productId", element: managersOnly(<ShopEdit />) },
                { path: "users", element: <ProtectedRoute roles={["admin"]}><UsersAdmin /></ProtectedRoute> },
            ],
        },

        {
            path: "/rooms",
            element: <Rooms />,
        },
        {
            path: "/rooms/:roomId",
            element: <RoomDetail />,
        },
        {
            path: "/routes",
            element: <Route />,
        },
        {
            path: "/routes/new",
            element: <CustomRoute />,
        },
        {
            path: "/routes/:routeId",
            element: <RouteDetail />,
        },
        {
            path: "/shop",
            element: <Shop />,
        },
        {
            path: "/orders",
            element: <Orders />
        },
        {
            path: "/contacts",
            element: <Messages />,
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
        {
            path: "/challenges",
            element: <Challenges />
        },
        {
            path: "/cart",
            element: <Cart />
        },
        {
            path: "/pointsOfInterest",
            element: <PointOfInterest />
        },
        {
            path: "/pointsOfInterest/:pointId",
            element: <PointOfInterestDetails />
        }
    ]);

    return (
        <div className={styles.App}>
            <ThemeProvider>
                <ToastContainer />
                <StockNotifications />
                <UsersProvider>
                    <ChatNotifications router={router} />
                    <RouterProvider router={router} />
                </UsersProvider>
            </ThemeProvider>
        </div>
    );
}

export default App;