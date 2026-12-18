import React, { useContext, useState } from "react";
import { SIDE_MENU_DATA } from "../../utils/data";
import { UserContext } from "../../context/userContext";
import { useNavigate } from "react-router-dom";
import CharAvatar from "../Cards/CharAvatar";
import Modal from "./Modal";
import DeleteAlert from "./DeleteAlert";

const SideMenu = ({ activeMenu, onNavigate }) => {
  const { user, clearUser } = useContext(UserContext);
  const navigate = useNavigate();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleClick = (route) => {
    if (route === "/logout") {
      setShowLogoutConfirm(true);
      return;
    }
    onNavigate?.();
    navigate(route);
  };

  const handleLogout = () => {
    localStorage.clear();
    clearUser();
    setShowLogoutConfirm(false);
    onNavigate?.();
    navigate("/login");
  };

  return (
    <>
      <div className="w-64 h-full lg:h-[calc(100vh-61px)] bg-white border-r border-gray-200/50 p-5 lg:sticky lg:top-[61px] z-10 overflow-y-auto">
        <div className="flex flex-col items-center justify-center gap-3 mt-3 mb-7">
          {user?.profileImageUrl ? (
            <img
              src={user?.profileImageUrl || ""}
              alt="Profile Image"
              className="w-20 h-20 bg-slate-400 rounded-full object-cover"
            />
          ) : (
            <CharAvatar
              fullName={user?.fullName}
              width="w-20"
              height="h-20"
              style="text-xl"
            />
          )}
          <h5 className="font-medium leading-6 text-gray-950 text-center">
            {user?.fullName || " "}
          </h5>
        </div>

        {SIDE_MENU_DATA.map((item, index) => {
          return (
            <button
              key={`menu_${index}`}
              className={`w-full flex items-center gap-4 text-[15px] ${
                activeMenu === item.label
                  ? "text-white bg-primary shadow-sm shadow-purple-500/20"
                  : "text-gray-700 hover:bg-purple-50"
              } py-3 px-6 rounded-lg mb-3 transition cursor-pointer`}
              onClick={() => handleClick(item.path)}
            >
              <item.icon className="text-xl" />
              {item.label}
            </button>
          );
        })}
      </div>

      <Modal
        isOpen={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        title="Sign Out"
      >
        <DeleteAlert
          variant="logout"
          content="Are you sure you want to sign out of your account?"
          subtext="You will need to sign in again to access your dashboard and records."
          onDelete={handleLogout}
          onCancel={() => setShowLogoutConfirm(false)}
          confirmText="Yes, Sign Out"
          cancelText="Cancel"
        />
      </Modal>
    </>
  );
};

export default SideMenu;
