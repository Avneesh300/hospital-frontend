import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import { MessageCircle } from "lucide-react";
import axiosInstance from "../helpers/axiosInstance";
import { onChat } from "../helpers/chatSocket";

export default function ChatNotification({ doctorId }) {
    const navigate = useNavigate();
    const location = useLocation();
    const pathRef = useRef(location.pathname);
    pathRef.current = location.pathname;
    const [total, setTotal] = useState(0);

    const fetchUnread = async () => {
        try {
            const fd = new FormData();
            fd.append("doctor_id", doctorId);
            const r = await axiosInstance.post("doctor_chat_patients", fd);
            if (r.data.status === "success") {
                const list = r.data.data || [];
                setTotal(list.reduce((s, p) => s + Number(p.unread_count || 0), 0));
            }
        } catch (err) {}
    };

    useEffect(() => {
        if (!doctorId) return;
        fetchUnread();                       // sirf ek baar, page load par

        return onChat((d) => {
            // reconnect hone par ya read hone par count sync
            if (d.event === "authed" || d.event === "chat:read") fetchUnread();

            // naya message aaya
            if (d.event === "chat:new" && d.message.sender_type === "patient") {
                fetchUnread();
                if (pathRef.current !== "/doctor_chat") toast.info("New message received");
            }
        });
    }, [doctorId]);

    return (
        <button
            type="button"
            className="btn btn-link text-decoration-none position-relative p-2"
            onClick={() => navigate("/doctor_chat")}
            aria-label="Chats"
            title="Chats"
        >
            <MessageCircle size={24} />
            {total > 0 && (
                <span className="position-absolute custom-badge translate-middle badge rounded-pill bg-danger">
                    {total > 99 ? "99+" : total}
                </span>
            )}
        </button>
    );
}