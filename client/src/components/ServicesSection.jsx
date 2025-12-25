import React from 'react'
import Symptom from '../assets/services/SymptomChecker.png'
import Teleconsult from '../assets/services/TeleConsultation.png'
import DigiRecord from '../assets/services/DigitalRecords.png'
import DocConnect from '../assets/services/DoctorConnect.png'
const services = [
    {
        title: "Symptom Checker",
        description: "Understand your symptoms and get basic health guidance.",
        image: Symptom,
    },
    {
        title: "Teleconsultation",
        description: "Connect with a doctor through phone or online consultation.",
        image: Teleconsult,
    },
    {
        title: "Health Records",
        description: "Store and access your health history securely anytime.",
        image: DigiRecord,
    },
    {
        title: "Doctor Connect",
        description: "Find and connect with nearby or trusted doctors.",
        image: DocConnect
    }
]
const ServicesSection = () => {
  return (
    <section className='bg-white px-6 py-16'>
        <div className='max-w-6xl mx-auto'>

            {/*Section Header*/}
            <div className='text-center mb-12'>
                <h2 className='text-2xl font-medium text-gray-800'>
                    Our Services
                </h2>
                <p className='mt-3 text-gray-600 text-base'>
                    Simple healthcare services designed for everyday needs.
                </p>
            </div>

            {/* Services */}
            <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6'>
                {services.map((service) => (
                    <div key={service.title} className='bg-green-50/60 p-6 rounded-lg hover:shadow-md transition'>
                        <img
                        src={service.image}
                        alt={service.title}
                        className='w-50 h-50 mx-auto mb-4'
                        />

                        <h3 className='text-lg font-medium text-gray-800'>
                            {service.title}
                        </h3>
                        <p className='mt-3 text-sm text-gray-600 leading-relaxed'>
                            {service.description}
                        </p>
                    </div>
                ))}
            </div>

        </div>
    </section>
  )
}

export default ServicesSection