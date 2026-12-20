import React from "react";

const context = {
    isLogged: false,
    setLogin: () => { },
    setUsers: () => { },
};

export const UsersContext = React.createContext(context);
