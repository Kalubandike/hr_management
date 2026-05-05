import React, { useState, useEffect, useCallback, useRef } from "react";
import { Badge } from "primereact/badge";
import { Button } from "primereact/button";
import { motion, AnimatePresence } from "framer-motion";
import { useDispatch } from "react-redux";
import { setToastAction } from "@/store/actions/appActions";
import axiosInstance from "@/helpers/axiosInstance";
import { formatDate, formatTime } from "@/lib/dates";
import * as Icons from "react-bootstrap-icons";
import { createPortal } from "react-dom";

interface Notification {
  id: number;
  title: string;
  message: string;
  type: "info" | "success" | "warning" | "error";
  is_read: boolean;
  created_at: string;
  link?: string;
}

export default function NotificationComponent() {
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLDivElement>(null);

  // Fetch notifications
  // const fetchNotifications = useCallback(async () => {
  //   setLoading(true);
  //   try {
  //     const response = await axiosInstance.get("/notifications/");
  //     const notifs = response.data.results || response.data;
  //     setNotifications(notifs);
  //     setUnreadCount(notifs.filter((n: Notification) => !n.is_read).length);
  //   } catch (error) {
  //     console.error("Error fetching notifications:", error);
  //   } finally {
  //     setLoading(false);
  //   }
  // }, []);

  // useEffect(() => {
  //   fetchNotifications();

  //   // Poll for new notifications every 30 seconds
  //   const interval = setInterval(fetchNotifications, 30000);
  //   return () => clearInterval(interval);
  // }, [fetchNotifications]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    };

    if (showDropdown) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showDropdown]);

  // Show toast for new unread notifications
  useEffect(() => {
    const unreadNotifications = notifications.filter((n) => !n.is_read);

    if (unreadNotifications.length > 0) {
      unreadNotifications.forEach((notification) => {
        // Only show toast for very recent notifications (last 5 seconds)
        const notifTime = new Date(notification.created_at).getTime();
        const now = new Date().getTime();
        const diffInSeconds = (now - notifTime) / 1000;

        if (diffInSeconds < 5) {
          dispatch(
            setToastAction({
              severity:
                notification.type === "error"
                  ? "error"
                  : notification.type === "warning"
                  ? "warn"
                  : notification.type === "success"
                  ? "success"
                  : "info",
              summary: notification.title,
              detail: notification.message,
              life: 5000,
            })
          );
        }
      });
    }
  }, [notifications, dispatch]);

  // Mark notification as read
  const markAsRead = async (notificationId: number) => {
    try {
      await axiosInstance.patch(`/notifications/${notificationId}/`, {
        is_read: true,
      });
      // fetchNotifications();
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  // Mark all as read
  const markAllAsRead = async () => {
    try {
      await axiosInstance.post("/notifications/mark_all_read/");
      // fetchNotifications();
    } catch (error) {
      console.error("Error marking all as read:", error);
    }
  };

  // Delete notification
  const deleteNotification = async (notificationId: number) => {
    try {
      await axiosInstance.delete(`/notifications/${notificationId}/`);
      // fetchNotifications();
      dispatch(
        setToastAction({
          severity: "success",
          summary: "Succès",
          detail: "Notification supprimée",
          life: 3000,
        })
      );
    } catch (error) {
      console.error("Error deleting notification:", error);
    }
  };

  const getIconByType = (type: string) => {
    switch (type) {
      case "success":
        return <Icons.CheckCircleFill className="text-green-500" size={20} />;
      case "warning":
        return (
          <Icons.ExclamationTriangleFill
            className="text-yellow-500"
            size={20}
          />
        );
      case "error":
        return <Icons.XCircleFill className="text-red-500" size={20} />;
      default:
        return <Icons.InfoCircleFill className="text-blue-500" size={20} />;
    }
  };

  const getBackgroundByType = (type: string) => {
    switch (type) {
      case "success":
        return "bg-green-50 border-green-200";
      case "warning":
        return "bg-yellow-50 border-yellow-200";
      case "error":
        return "bg-red-50 border-red-200";
      default:
        return "bg-blue-50 border-blue-200";
    }
  };

  return (
    <>
    <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="p-2 text-muted-foreground hover:bg-primary hover:text-primary-foreground rounded-lg transition-colors relative cursor-pointer"
                >
                  <Icons.Bell size={22} />
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                </button>
    
                {/* Notification Dropdown */}
                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 z-50">
                    
      <AnimatePresence>
        <motion.div
          ref={dropdownRef}
          initial={{ opacity: 0, y: -10, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          className="absolute right-0 ml-2 top-0 w-[400px] bg-popover rounded-lg shadow-2xl border border-border z-[9999]"
          style={{ maxWidth: "calc(100vw - 100px)" }}
        >
          {/* Header */}
          <div className="flex justify-between items-center px-4 py-2 border-b border-border">
            <span className="font-semibold">Notifications</span>
            {unreadCount > 0 && (
              <Button
                label="Tout marquer comme lu"
                text
                size="small"
                onClick={markAllAsRead}
                className="text-sm"
              />
            )}
          </div>

          {/* Content */}
          <div className="max-h-[600px] overflow-y-auto p-4">
            {loading ? (
              <div className="flex justify-center items-center py-8">
                <i className="pi pi-spin pi-spinner text-3xl text-muted-foreground"></i>
              </div>
            ) : notifications.length === 0 ? (
              <div className="text-center py-8">
                <Icons.BellSlash
                  className="mx-auto text-muted-foreground mb-3"
                  size={48}
                />
                <p className="text-muted-foreground">Aucune notification</p>
              </div>
            ) : (
              <div className="space-y-3">
                {notifications.map((notification, index) => (
                  <motion.div
                    key={notification.id}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -100 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className={`p-4 rounded-lg border ${getBackgroundByType(
                      notification.type
                    )} ${
                      !notification.is_read ? "border-l-4" : ""
                    } hover:shadow-md transition-shadow`}
                  >
                    <div className="flex gap-3">
                      <div className="mt-1">
                        {getIconByType(notification.type)}
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start mb-1">
                          <h4
                            className={`font-semibold ${
                              !notification.is_read
                                ? "text-foreground"
                                : "text-muted-foreground"
                            }`}
                          >
                            {notification.title}
                          </h4>
                          {!notification.is_read && (
                            <span className="flex h-2 w-2 ml-2">
                              <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-blue-400 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                            </span>
                          )}
                        </div>
                        <p
                          className={`text-sm mb-2 ${
                            !notification.is_read
                              ? "text-foreground"
                              : "text-muted-foreground/90"
                          }`}
                        >
                          {notification.message}
                        </p>
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-muted-foreground/90">
                            <i className="pi pi-clock mr-1"></i>
                            {formatDate(notification.created_at)} à{" "}
                            {formatTime(notification.created_at)}
                          </span>
                          <div className="flex gap-2">
                            {!notification.is_read && (
                              <Button
                                icon="pi pi-check"
                                text
                                rounded
                                size="small"
                                onClick={() => markAsRead(notification.id)}
                                tooltip="Marquer comme lu"
                                tooltipOptions={{ position: "bottom" }}
                                className="h-8 w-8"
                              />
                            )}
                            <Button
                              icon="pi pi-trash"
                              text
                              rounded
                              size="small"
                              severity="danger"
                              onClick={() =>
                                deleteNotification(notification.id)
                              }
                              tooltip="Supprimer"
                              tooltipOptions={{ position: "bottom" }}
                              className="h-8 w-8"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
                  </div>
                )}
    </>
  );
}
