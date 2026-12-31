import { useContext, useEffect } from "react";
import { toast } from "react-toastify";
import { UsersContext } from "../../contexts/UsersProvider/UsersContext";
import socket, { socketAddListener, socketRemoveListener } from "../../socket/socket";

// diz ao servidor qual é a sessão de visitante deste browser
function identify() {
  const sessionId = localStorage.getItem("visitSession");
  const token = localStorage.getItem("visitSessionToken");

  if (sessionId && token) socket.emit("identify", { sessionId, token });
}

export default function ChatNotifications({ router }) {
  const { isLogged } = useContext(UsersContext);

  useEffect(() => {
    socket.on("connect", identify);
    window.addEventListener("visit-session", identify);

    return () => {
      socket.off("connect", identify);
      window.removeEventListener("visit-session", identify);
    };
  }, []);

  // ao entrar ou sair da conta, volta a ligar para o servidor ler o novo cookie
  useEffect(() => {
    socket.disconnect().connect();
  }, [isLogged]);

  useEffect(() => {
    function onMessage({ messageId, sessionId, author, text }) {
      const own = sessionId === localStorage.getItem("visitSession");
      const toStaff = author === "visitor" && isLogged;
      const toVisitor = author === "staff" && own;

      if (!toStaff && !toVisitor) return;

      const target = toStaff ? `/admin/mensagens?conversa=${sessionId}` : "/contacts";
      const { pathname, search } = router.state.location;

      // não avisa se a conversa já está aberta
      if (pathname + search === target) return;

      const title = toStaff ? "Nova mensagem de um visitante" : "A equipa do museu respondeu";

      toast.info(
        <div>
          <strong>{title}</strong>
          <div>{text.length > 80 ? `${text.slice(0, 80)}…` : text}</div>
          <u>Abrir conversa</u>
        </div>,
        { position: "bottom-right", toastId: messageId, onClick: () => router.navigate(target) }
      );
    }

    socketAddListener("chat_message", onMessage);
    return () => socketRemoveListener("chat_message", onMessage);
  }, [isLogged, router]);

  return null;
}