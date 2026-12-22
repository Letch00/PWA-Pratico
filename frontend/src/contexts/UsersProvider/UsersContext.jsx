import React from "react";

const context = {
    isLogged: false,
    setLogin: () => { },
    setUsers: () => { },
    role: null,
    setRole: () => { },
    refreshUser: async () => { },
    setUsers: () => { },
};

export const UsersContext = React.createContext(context);
