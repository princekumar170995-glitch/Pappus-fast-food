import { useState } from 'react';
import Navbar from '../components/Navbar';
import HeroSection from '../components/HeroSection';
import PopularSection from '../components/PopularSection';
import MenuSection from '../components/MenuSection';
import StorySection from '../components/StorySection';
import WhyChooseUs from '../components/WhyChooseUs';
import ContactSection from '../components/ContactSection';
import Footer from '../components/Footer';
import CartDrawer from '../components/CartDrawer';
import DishModal from '../components/DishModal';

export default function HomePage() {
  const [selectedDish, setSelectedDish] = useState(null);

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDF9] text-[#1C1917]">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <PopularSection onSelectDish={setSelectedDish} />
        <MenuSection onSelectDish={setSelectedDish} />
        <StorySection />
        <WhyChooseUs />
        <ContactSection />
      </main>
      <Footer />
      <CartDrawer />
      <DishModal dish={selectedDish} onClose={() => setSelectedDish(null)} />
    </div>
  );
}
