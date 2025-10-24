import Link from "next/link";
import { IoMenu } from "react-icons/io5";
import { SlBasket } from "react-icons/sl";
import { PiAirplaneTakeoff } from "react-icons/pi";
import { CiHeart } from "react-icons/ci";





export default function Navbar() {
    return (
        <div className="navbar shadow-sm ">
            <div className="container flex items-center justify-between max-w-[98%] mx-auto">
                <div className="flex items-center gap-10">
                    <a className="font-semibold tracking-wider text-2xl"><span className="text-primary font-bold">M</span>ars <span className="text-primary font-bold">M</span>arket</a>
                    <button className="bg-primary p-1 mr-5 rounded-lg flex items-center gap-2 font-bold text-[14px]"><IoMenu className="text-3xl font-semibold" /> Tovarlar katalogi</button>
                </div>
                <div className="flex gap-14 flex-1">
                    <label className="input p-2 border w-full border-primary">
                        <input type="search" required placeholder="Search" />
                        <svg className="h-[1em] text-xl" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                            <g
                                strokeLinejoin="round"
                                strokeLinecap="round"
                                strokeWidth="2.5"
                                fill="none"
                                stroke="currentColor"
                            >
                                <circle cx="11" cy="11" r="8"></circle>
                                <path d="m21 21-4.3-4.3"></path>
                            </g>
                        </svg>
                    </label>
                    <div className="flex gap-5">
                        <Link href="/basket" className="flex  cursor-pointer  flex-col"><SlBasket className="text-2xl text-center" /><span className="text-[12px]">Savat</span></Link>
                        <button className="flex cursor-pointer items-center  flex-col"><PiAirplaneTakeoff className="text-2xl text-center" /><span className="text-[12px]">Aviachiptalar</span></button>
                        <Link href="/favourite" className="flex cursor-pointer items-center  flex-col"><CiHeart className="text-2xl text-center" /><span className="text-[12px]">Saralanganlar</span></Link>
                    </div>
                    <div className="dropdown dropdown-end">
                        <div tabIndex={0} role="button" className="btn btn-ghost btn-circle avatar">
                            <div className="w-10 rounded-full">
                                <img
                                    alt="Tailwind CSS Navbar component"
                                    src="https://img.daisyui.com/images/stock/photo-1534528741775-53994a69daeb.webp" />
                            </div>
                        </div>
                        <ul
                            tabIndex={0}
                            className="menu menu-sm dropdown-content bg-base-100 rounded-box z-1 mt-3 w-52 p-2 shadow">
                            <li>
                                <a className="justify-between">
                                    Profile
                                    <span className="badge">New</span>
                                </a>
                            </li>
                            <li><a>Settings</a></li>
                            <li><a>Logout</a></li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    )
}