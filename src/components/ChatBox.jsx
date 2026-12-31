import React, { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import axiosInstance from "../helpers/axiosInstance";
import { onChat, sendChat, isChatOnline } from "../helpers/chatSocket";
import VideoCall from "./VideoCall";

const merge = (a, b) => {
    const map = new Map();
    [...a, ...b].forEach((m) => map.set(String(m.id), m));
    return [...map.values()].sort((x, y) => Number(x.id) - Number(y.id));
};

const fmtTime = (v) => {
    if (!v) return "";
    const d = new Date(String(v).replace(" ", "T"));
    return isNaN(d) ? "" : d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
};

export default function ChatBox({ doctorId, patientId, myRole, title }) {
    const [messages, setMessages] = useState([]);
    const [text, setText] = useState("");
    const [online, setOnline] = useState(isChatOnline());
    const boxRef = useRef(null);

    const [peerOnline, setPeerOnline] = useState(false);
    const peerRoom = myRole === "doctor" ? `patient:${patientId}` : `doctor:${doctorId}`;

    const loadMessages = useCallback(async () => {
        try {
            const fd = new FormData();
            fd.append("doctor_id", doctorId);
            fd.append("patient_id", patientId);
            const r = await axiosInstance.post("chat_list", fd);
            if (r.data.status === "success") {
                setMessages((prev) => merge(prev, r.data.data || []));
            }
        } catch (err) {
            toast.error(err?.response?.data?.message || "Chat load failed");
        }
    }, [doctorId, patientId]);

    const markRead = useCallback(() => {
        sendChat({ action: "read", doctor_id: doctorId, patient_id: patientId });
    }, [doctorId, patientId]);

    // chat khulte hi / patient badalte hi: history + read
    useEffect(() => {
        setMessages([]);
        loadMessages();
        markRead();
        sendChat({ action: "presence", doctor_id: doctorId, patient_id: patientId });
    }, [doctorId, patientId, loadMessages, markRead]);

    // live events
    useEffect(() => {
        const same = (m) =>
            String(m.patient_id) === String(patientId) && String(m.doctor_id) === String(doctorId);

        return onChat((d) => {
            if (d.event === "authed") {
                setOnline(true);
                loadMessages();
                markRead();
                sendChat({ action: "presence", doctor_id: doctorId, patient_id: patientId });  // reconnect pe dobara
            }
            if (d.event === "offline") { setOnline(false); setPeerOnline(false); }

            if (d.event === "presence" && d.room === peerRoom) setPeerOnline(d.online);
            if (d.event === "chat:new" && same(d.message)) {
                setMessages((prev) => merge(prev, [d.message]));
                if (d.message.sender_type !== myRole) markRead();   // chat khula hai, to turant read
            }

            // samne wale ne padh liya to meri bheji hui sab messages "seen"
            if (d.event === "chat:read" && same(d) && d.reader !== myRole) {
                setMessages((prev) =>
                    prev.map((m) => (m.sender_type === myRole ? { ...m, is_read: 1 } : m))
                );
            }
        });
    }, [doctorId, patientId, myRole, loadMessages, markRead]);

    // naya message aaye to neeche scroll
    useEffect(() => {
        if (boxRef.current) boxRef.current.scrollTop = boxRef.current.scrollHeight;
    }, [messages.length]);

    const handleSend = (e) => {
        e.preventDefault();
        const msg = text.trim();
        if (!msg) return;
        sendChat({ action: "send", doctor_id: doctorId, patient_id: patientId, message: msg });
        setText("");   // message server se "chat:new" ke roop me wapas aayega
    };

    return (
        <div className="card border-0">
            <div className="d-flex justify-content-between align-items-center mb-2">
                <h6 className="fw-bold mb-0">{title}</h6>
                <div className="d-flex align-items-center gap-2">
                    <VideoCall doctorId={doctorId} patientId={patientId} myRole={myRole} online={online} />
                    <span className={`badge ${!online ? "text-bg-warning" : peerOnline ? "text-bg-success" : "text-bg-secondary"}`}>
                        {!online ? "Connecting..." : peerOnline ? "Online" : "Offline"}
                    </span>
                </div>
            </div>

            <div
                ref={boxRef}
                className="border rounded-3 p-3 bg-body-tertiary"
                style={{ height: 360, overflowY: "auto" }}
            >
                {messages.length === 0 ? (
                    <div className="text-center text-body-secondary mt-5">No messages yet. Say hello!</div>
                ) : (
                    messages.map((m) => {
                        const mine = m.sender_type === myRole;
                        return (
                            <div key={m.id} className={`d-flex mb-2 ${mine ? "justify-content-end" : "justify-content-start"}`}>
                                <div
                                    className={`px-3 py-2 rounded-3 ${mine ? "bg-primary text-white" : "bg-white border"}`}
                                    style={{ maxWidth: "75%" }}
                                >
                                    <div className="text-break" style={{ whiteSpace: "pre-wrap" }}>{m.message}</div>
                                    <div className={`text-end ${mine ? "text-white-50" : "text-secondary"}`} style={{ fontSize: 11 }}>
                                        {fmtTime(m.created_at)}
                                        {mine && (
                                            Number(m.is_read) === 1 ? (
                                                <span className="ms-1 fw-bold" style={{ color: "#4ade80", fontSize: 13 }} title="Seen">✓✓</span>
                                            ) : (
                                                <span className="ms-1" title="Sent">✓</span>
                                            )
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            <form className="d-flex gap-2 mt-3" onSubmit={handleSend}>
                <input
                    type="text"
                    className="form-control"
                    placeholder="Type a message..."
                    value={text}
                    maxLength={2000}
                    onChange={(e) => setText(e.target.value)}
                />
                <button type="submit" className="btn btn-primary" disabled={!text.trim() || !online}>
                    Send
                </button>
            </form>
        </div>
    );
}