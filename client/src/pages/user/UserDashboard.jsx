import React from 'react'
import { CalendarCheck, ClipboardList, FileText, Search, Stethoscope, User } from 'lucide-react'


const cards = [
  {
    title: "Profile Update",
    desc: "Update your personal information for doctor use",
    icon: User,
    color: "bg-blue-50 text-blue-600"
  },
  {
    title: "Symptom Checker",
    desc: "Tell your symptoms to AI for guided suggestions",
    icon: Stethoscope,
    color: "bg-purple-50 text-purple-600"
  },
  {
    title: "Prescription Tracker",
    desc: "Track and manage your prescriptions",
    icon: ClipboardList,
    color: "bg-green-50 text-green-600"
  },
  {
    title: "Find Doctors",
    desc: "Search nearby doctors and view profiles",
    icon: Search,
    color: "bg-yellow-50 text-yellow-600"
  },
  {
    title: "Book Appointments",
    desc: "Schedule and track your doctor appointments",
    icon: CalendarCheck,
    color: "bg-pink-50 text-yellow-600"
  },
  {
    title: "Medical Reports",
    desc: "Store and access previous medical records",
    icon: FileText,
    color: "bg-indigo-50 text-indigo-600"
  }
]
const UserDashboard = () => {
  return (
    <div className='grid grid-cols-1 md:grid-cols-2 gap-6 p-5'>
       {cards.map(({title, desc, icon: Icon, color}) => (
        <div key={title} className='group bg-white rounded-2xl p-5 shadow-md border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer '>
            
            <div className={`w-12 h-12 flex items-center justify-center rounded-xl ${color}`}>
              <Icon size={22} />
            </div>
            <h2 className='text-lg font-semibold mt-4 group-hover:text-blue-600 transition'>
              {title}
            </h2>
            <p className='text-sm text-gray-600 mt-1'>
              {desc}
            </p>
        </div>
       ))}
    </div>
  )
}

export default UserDashboard