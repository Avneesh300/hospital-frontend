import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { MessageCircle } from "lucide-react";
import axiosInstance from "../helpers/axiosInstance";

export default function ChatNotification({ doctorId }) {
    const navigate = useNavigate();
    const [total, setTotal] = useState(0);
    const prevTotal = useRef(null);

    const fetchUnread = async () => {
        try {
            const formdata = new FormData();
            formdata.append("doctor_id", doctorId);
            const response = await axiosInstance.post("doctor_chat_patients", formdata);
            if (response.data.status === "success") {
                const list = response.data.data || [];
                const count = list.reduce((s, p) => s + Number(p.unread_count || 0), 0);
                setTotal(count);
                if (prevTotal.current !== null && count > prevTotal.current) {
                    toast.info("New message received");
                }
                prevTotal.current = count;
            }
        } catch (err) {
            // notification me error dikhane ki zaroorat nahi
        }
    };

    useEffect(() => {
        if (!doctorId) return;
        fetchUnread();
        const timer = setInterval(fetchUnread, 5000);
        return () => clearInterval(timer);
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