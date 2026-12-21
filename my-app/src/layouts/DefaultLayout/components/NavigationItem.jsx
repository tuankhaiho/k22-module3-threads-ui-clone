import { NavLink, useLocation } from "react-router";

export default function NavigationItem({ path, onClick, children }) {
    const { pathname } = useLocation();
    const handleActive = ({ isActive }) => {
        return isActive
            ? "text-black bg-bg-nav-item-hover grid place-items-center rounded-xl w-15 aspect-[4/3]"
            : "text-fg-nav-item grid place-items-center rounded-xl w-15 aspect-[4/3] hover:bg-bg-nav-item-hover";
    };

    if (path) {
        return (
            <NavLink to={path} className={handleActive}>
                {path === "/" && pathname === "/" ? (
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="1em"
                        height="1em"
                        aria-label="Home"
                        className="transition-colors duration-200 text-threads-nav-icon-active h-6 w-6"
                        viewBox="0 0 26 26"
                        fill="currentColor"
                    >
                        <path
                            fill="currentColor"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeWidth="2.5"
                            d="M2.25 12.886v7.864a2 2 0 0 0 2 2h4a.5.5 0 0 0 .5-.5V17.5a4.25 4.25 0 0 1 8.5 0v4.75a.5.5 0 0 0 .5.5h4a2 2 0 0 0 2-2v-7.864a5 5 0 0 0-1.855-3.887l-5.75-4.654a5 5 0 0 0-6.29 0L4.105 9a5 5 0 0 0-1.855 3.887Z"
                        ></path>
                    </svg>
                ) : (
                    children
                )}
            </NavLink>
        );
    }

    return (
        <button
            type="button"
            onClick={onClick}
            aria-label="Tạo bài viết mới"
            className="text-fg-nav-item grid place-items-center rounded-xl w-15 aspect-[4/3] bg-bg-nav-item-hover hover:text-black hover:cursor-pointer"
        >
            {children}
        </button>
    );
}
