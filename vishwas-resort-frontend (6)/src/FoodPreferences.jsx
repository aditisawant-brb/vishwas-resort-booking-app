import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import bgImg from './assets/night_time.jpg';
import { api } from './api';

export default function FoodPreferences() {
  const navigate = useNavigate();
  const [isJain, setIsJain] = useState(false);
  const [selectedItems, setSelectedItems] = useState({});
  
  // Profile State for Welcome Message
  const [profile, setProfile] = useState({ firstName: "Guest" });
  // Group Split States
  const [totalGuests, setTotalGuests] = useState(1);
  const [vegCount, setVegCount] = useState(1);
  const [nonVegCount, setNonVegCount] = useState(0);
  const [specialRequests, setSpecialRequests] = useState('');

  // Fetch Profile and booking record
  useEffect(() => {
    api("/api/v1/auth/me")
      .then(r => setProfile(r.data || r))
      .catch(() => console.warn("Could not fetch profile"));
    const bookingId = Number(localStorage.getItem('bookingId'));
    if (!bookingId) return;
    api(`/api/bookings/${bookingId}`)
      .then(booking => {
        const adults = Number(booking.adults) || 0;
        const children = Number(booking.children) || 0;
        const calculatedTotalGuests = Number(booking.totalGuests) || (adults + children) || 1;
        setTotalGuests(calculatedTotalGuests);
        setVegCount(calculatedTotalGuests); // Default all guests to veg initially
        setNonVegCount(0);
      })
      .catch(() => console.warn("Could not fetch booking guest count"));
  }, []);

  // Menu Options Architecture
  const vegMenu = {
    breakfast: { 
      title: "Breakfast Selection", limit: 2, 
      items: [
        { name: "Poha", image: "https://www.mrishtanna.com/wp-content/uploads/2018/04/vegetable-poha-recipe-1.jpg" },
        { name: "Misal Pav", image: "https://smithakalluraya.com/wp-content/uploads/2014/05/misal-pav-recipe-1.jpg" },
        { name: "Idli-Sambar with Coconut Chutney", image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=150&auto=format&fit=crop&q=80" },
        { name: "Upma", image: "https://images.unsplash.com/photo-1541832676-9b763b0239ab?w=150&auto=format&fit=crop&q=80" }
      ] 
    },
    breakfast_fixed: { 
      title: "Breakfast Beverages", limit: null, 
      items: [
        { name: "Fresh Fruits Platter", image: "https://www.facebook.com/Inspobyrio/posts/bring-color-and-joy-to-your-table-with-this-colorful-fruit-platter-tutorial-easy/956612340443092/" }, 
        { name: "Tea / Coffee / Lemon Water", image: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=150&auto=format&fit=crop&q=80" }
      ] 
    },
    lunch_mains_fixed: {
      title: "Lunch Mains", limit: null,
      items: [
        { name: "Paneer Butter Masala", image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=150&auto=format&fit=crop&q=80" }
      ]
    },
    lunch_dal: { 
      title: "Lunch Dal Choice", limit: 1, 
      items: [
        { name: "Dal Tadka", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT8SiGBZMbbRKxMq2NIwwlS4Y0lR4VlydKp9X_ERyOtShn_5eHJhWAsYjI&s=10" }, 
        { name: "Dal Fry", image: "https://vegecravings.com/wp-content/uploads/2018/02/Dal-Fry-Recipe-Step-By-Step-Instructions.jpg" }
      ] 
    },
    lunch_rice: { 
      title: "Lunch Rice Choice", limit: 1, 
      items: [
        { name: "Steamed Rice", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTiz4mHV49ZQB9an8U8_d6qLTGH5ADsxoMQQLFEHdMXqZ2WCfLjD3re81rW&s=10" }, 
        { name: "Jeera Rice", image: "https://delishbite.in/wp-content/uploads/2023/07/Blog_1-3.jpg" }
      ] 
    },
    lunch_bread: {
      title: "Lunch Bread Choice", limit: 1,
      items: [
        { name: "Chapati", image: "https://cdn1.foodviva.com/static-content/food-images/roti-paratha-recipes/roti-chapati/roti-chapati-1.jpg" },
        { name: "Tandoori Roti", image: "https://www.cookwithmanali.com/wp-content/uploads/2021/07/Tandoori-Roti-500x500.jpg" },
        { name: "Bhakari", image: "https://5.imimg.com/data5/QS/DV/BY/ANDROID-74321105/product-jpeg.jpg" }
      ]
    },
    lunch_fixed: { 
      title: "Lunch Sides & Dessert", limit: null, 
      items: [
        { name: "Salad & Papad & Pickles", image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=150&auto=format&fit=crop&q=80" }, 
        { name: "Gulab Jamun", image: "https://i0.wp.com/www.chitrasfoodbook.com/wp-content/uploads/2016/10/gulab-jamun-using-mix.jpg?w=1200&ssl=1" }
      ] 
    },
    snacks_beverage: { 
      title: "Evening Beverage", limit: 1, 
      items: [
        { name: "Masala Chai", image: "https://www.jcookingodyssey.com/wp-content/uploads/2026/04/masala-chai.jpg" }, 
        { name: "Coffee", image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=150&auto=format&fit=crop&q=80" }
      ] 
    },
    snacks_food: { 
      title: "Evening Snack", limit: 1, 
      items: [
        { name: "Biscuits", image: "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=150&auto=format&fit=crop&q=80" }, 
        { name: "Wafers", image: "https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=150&auto=format&fit=crop&q=80" },
        { name: "Farsan", image: "https://babuslaxminarayanchiwda.com/cdn/shop/files/best_farsan_31255982-ecf0-4f2d-989a-5ca08b0124d0_1024x.webp?v=1764842288" }
      ] 
    },
    dinner_veg_choice: { 
      title: "Dinner Veg Choice", limit: 1, 
      items: [
        { name: "Veg Kolhapuri", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSTUkvbdFBkJkfVTtk0-grOS19ufvoazFe1fQvIyivSOjFW1a3yJoMY-AH3&s=10" }, 
        { name: "Mix Vegetables", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcStUmHTzlE_5yTcpqdzIIH57Ct31pTPRYn1TlQd4scOvw&s=10" }
      ] 
    },
    dinner_veg_fixed: {
      title: "Dinner Additional Mains", limit: null,
      items: [
        { name: "Potato Vegetables", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRGYlOys921jK0dOuJtidXNoDwvXtiSl8m3yjzDIZEDTI72Hv95MGZNpQk&s=10" }
      ]
    },
    dinner_dal: { 
      title: "Dinner Dal Choice", limit: 1, 
      items: [
        { name: "Dal Tadka", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT8SiGBZMbbRKxMq2NIwwlS4Y0lR4VlydKp9X_ERyOtShn_5eHJhWAsYjI&s=10" }, 
        { name: "Dal Fry", image: "https://vegecravings.com/wp-content/uploads/2018/02/Dal-Fry-Recipe-Step-By-Step-Instructions.jpg" }
      ] 
    },
    dinner_rice: { 
      title: "Dinner Rice Choice", limit: 1, 
      items: [
        { name: "Steamed Rice", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTiz4mHV49ZQB9an8U8_d6qLTGH5ADsxoMQQLFEHdMXqZ2WCfLjD3re81rW&s=10" }, 
        { name: "Jeera Rice", image: "https://delishbite.in/wp-content/uploads/2023/07/Blog_1-3.jpg" }
      ] 
    },
    dinner_bread: {
      title: "Dinner Bread Choice", limit: 1,
      items: [
        { name: "Chapati", image: "https://cdn1.foodviva.com/static-content/food-images/roti-paratha-recipes/roti-chapati/roti-chapati-1.jpg" },
        { name: "Tandoori Roti", image: "https://www.cookwithmanali.com/wp-content/uploads/2021/07/Tandoori-Roti-500x500.jpg" },
        { name: "Bhakari", image: "https://5.imimg.com/data5/QS/DV/BY/ANDROID-74321105/product-jpeg.jpg" }
      ]
    },
    dinner_fixed: { 
      title: "Dinner Sides & Dessert", limit: null, 
      items: [
        { name: "Salad & Papad & Pickles", image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=150&auto=format&fit=crop&q=80" }, 
        { name: "Ice Cream", image: "https://images.unsplash.com/photo-1501443762994-82bd5dace89a?w=150&auto=format&fit=crop&q=80" }
      ] 
    }
  };

  const nonVegMenu = {
    breakfast: { 
      title: "Breakfast Choices", limit: 2, 
      items: [
        { name: "Bhurji Pav", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTGkhjUllxgW1U3MfAKgpsGKBHY77dQmpE7z5JXVVAkc_-JL6Xq9Dn8T7o&s=10" }, 
        { name: "Omlet Pav", image: "https://thumbs.dreamstime.com/b/spicy-indian-masala-omelette-typical-recipe-normally-eaten-breakfast-286598455.jpg" }, 
        { name: "Boiled Egg bhurji", image: "https://c.ndtvimg.com/2021-09/pivcldqo_boiled-egg-bhurji_625x300_08_September_21.jpg?im=FeatureCrop,algorithm=dnn,width=1200,height=675" }
      ] 
    },
    breakfast_fixed: { 
      title: "Breakfast Sides", limit: null, 
      items: [
        { name: "Fresh Fruits", image: "https://www.facebook.com/Inspobyrio/posts/bring-color-and-joy-to-your-table-with-this-colorful-fruit-platter-tutorial-easy/956612340443092/" }, 
        { name: "Tea / Coffee / Lemon Water", image: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=150&auto=format&fit=crop&q=80" }
      ] 
    },
    lunch_chicken: { 
      title: "Lunch Mains", limit: 1, 
      items: [
        { name: "Chicken Sukha", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQnEmmy7Fr5_cF2lTAlXNKrB1sYfshb-Jz1396XEKXbwyTtNByka-6lbpQ&s=10" }, 
        { name: "Chicken Masala", image: "https://sinfullyspicy.com/wp-content/uploads/2023/09/1200-by-1200-images-1.jpg" }
      ] 
    },
    lunch_rice: { 
      title: "Lunch Rice Choice", limit: 1, 
      items: [
        { name: "Steamed Rice", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTiz4mHV49ZQB9an8U8_d6qLTGH5ADsxoMQQLFEHdMXqZ2WCfLjD3re81rW&s=10" }, 
        { name: "Jeera Rice", image: "https://delishbite.in/wp-content/uploads/2023/07/Blog_1-3.jpg" }
      ] 
    },
    lunch_bread: {
      title: "Lunch Bread Choice", limit: 1,
      items: [
        { name: "Chapati", image: "https://cdn1.foodviva.com/static-content/food-images/roti-paratha-recipes/roti-chapati/roti-chapati-1.jpg" },
        { name: "Tandoori Roti", image: "https://www.cookwithmanali.com/wp-content/uploads/2021/07/Tandoori-Roti-500x500.jpg" },
        { name: "Bhakari", image: "https://5.imimg.com/data5/QS/DV/BY/ANDROID-74321105/product-jpeg.jpg" }
      ]
    },
    lunch_fixed: { 
      title: "Lunch Sides & Dessert", limit: null, 
      items: [
        { name: "Salad & Papad & Pickles", image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=150&auto=format&fit=crop&q=80" }, 
        { name: "Gulab Jamun", image: "https://i0.wp.com/www.chitrasfoodbook.com/wp-content/uploads/2016/10/gulab-jamun-using-mix.jpg?w=1200&ssl=1" }
      ] 
    },
    snacks_beverage: { 
      title: "Evening Beverage", limit: 1, 
      items: [
        { name: "Masala Chai", image: "https://www.jcookingodyssey.com/wp-content/uploads/2026/04/masala-chai.jpg" }, 
        { name: "Coffee", image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=150&auto=format&fit=crop&q=80" }
      ] 
    },
    snacks_food: { 
      title: "Evening Snack", limit: 1, 
      items: [
        { name: "Biscuits", image: "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=150&auto=format&fit=crop&q=80" }, 
        { name: "Wafers", image: "https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=150&auto=format&fit=crop&q=80" },
        { name: "Farsan", image: "https://babuslaxminarayanchiwda.com/cdn/shop/files/best_farsan_31255982-ecf0-4f2d-989a-5ca08b0124d0_1024x.webp?v=1764842288" }
      ] 
    },
    dinner_chicken: { 
      title: "Dinner Mains", limit: 1, 
      items: [
        { name: "Chicken Sukha", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQnEmmy7Fr5_cF2lTAlXNKrB1sYfshb-Jz1396XEKXbwyTtNByka-6lbpQ&s=10" }, 
        { name: "Chicken Masala", image: "https://sinfullyspicy.com/wp-content/uploads/2023/09/1200-by-1200-images-1.jpg" }
      ] 
    },
    dinner_rice: { 
      title: "Dinner Rice Choice", limit: 1, 
      items: [
        { name: "Steamed Rice", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTiz4mHV49ZQB9an8U8_d6qLTGH5ADsxoMQQLFEHdMXqZ2WCfLjD3re81rW&s=10" }, 
        { name: "Jeera Rice", image: "https://delishbite.in/wp-content/uploads/2023/07/Blog_1-3.jpg" }
      ] 
    },
    dinner_bread: {
      title: "Dinner Bread Choice", limit: 1,
      items: [
        { name: "Chapati", image: "https://cdn1.foodviva.com/static-content/food-images/roti-paratha-recipes/roti-chapati/roti-chapati-1.jpg" },
        { name: "Tandoori Roti", image: "https://www.cookwithmanali.com/wp-content/uploads/2021/07/Tandoori-Roti-500x500.jpg" },
        { name: "Bhakari", image: "https://5.imimg.com/data5/QS/DV/BY/ANDROID-74321105/product-jpeg.jpg" }
      ]
    },
    dinner_fixed: { 
      title: "Dinner Sides & Dessert", limit: null, 
      items: [
        { name: "Salad & Papad & Pickles", image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=150&auto=format&fit=crop&q=80" }, 
        { name: "Icecream", image: "https://images.unsplash.com/photo-1501443762994-82bd5dace89a?w=150&auto=format&fit=crop&q=80" }
      ] 
    }
  };

  const handleItemSelect = (category, itemName, limit) => {
    if (!limit) return;
    const currentSelected = selectedItems[category] || [];
    if (currentSelected.includes(itemName)) {
      setSelectedItems({
        ...selectedItems,
        [category]: currentSelected.filter(i => i !== itemName)
      });
    } else {
      if (currentSelected.length < limit) {
        setSelectedItems({ ...selectedItems, [category]: [...currentSelected, itemName] });
      } else {
        setSelectedItems({ ...selectedItems, [category]: [currentSelected[1] || itemName, itemName].slice(-limit) });
      }
    }
  };

  const validateSelections = () => {
    const missing = [];
    const totalSelectedEaters = vegCount + nonVegCount;
    if (totalSelectedEaters !== totalGuests) {
      missing.push(`Total assigned eaters (${totalSelectedEaters}) must exactly match your Group Volume (${totalGuests}).`);
      return missing; 
    }
    if (vegCount > 0) {
      Object.entries(vegMenu).forEach(([key, section]) => {
        if (section.limit) {
          const uniqueKey = `veg_${key}`;
          const selected = selectedItems[uniqueKey] || [];
          if (selected.length < section.limit) {
            missing.push(`Vegetarian: ${section.title} (${section.limit - selected.length} more selection${section.limit - selected.length > 1 ? 's' : ''} needed)`);
          }
        }
      });
    }
    if (nonVegCount > 0) {
      Object.entries(nonVegMenu).forEach(([key, section]) => {
        if (section.limit) {
          const uniqueKey = `nonveg_${key}`;
          const selected = selectedItems[uniqueKey] || [];
          if (selected.length < section.limit) {
            missing.push(`Non-Vegetarian: ${section.title} (${section.limit - selected.length} more selection${section.limit - selected.length > 1 ? 's' : ''} needed)`);
          }
        }
      });
    }
    return missing;
  };

  const mealLabelForKey = (key) => {
    const withoutDiet = key.replace(/^veg_|^nonveg_/, '');
    if (withoutDiet.startsWith('breakfast')) return 'Breakfast';
    if (withoutDiet.startsWith('lunch')) return 'Lunch';
    if (withoutDiet.startsWith('dinner')) return 'Dinner';
    return 'Other';
  };

  const saveDiningPlan = async () => {
    const missingSelections = validateSelections();
    
    if (missingSelections.length > 0) {
      alert(`Please resolve the following issues:\n\n• ${missingSelections.join('\n• ')}`);
      return;
    }
    try {
      const vegSelections = [];
      const nonVegSelections = [];
      if (vegCount > 0) {
        Object.keys(selectedItems)
          .filter(key => key.startsWith('veg_'))
          .forEach(key => {
            const meal = mealLabelForKey(key);
            (selectedItems[key] || []).forEach(item => vegSelections.push(`${meal}: ${item}`));
          });
      }
      if (nonVegCount > 0) {
        Object.keys(selectedItems)
          .filter(key => key.startsWith('nonveg_'))
          .forEach(key => {
            const meal = mealLabelForKey(key);
            (selectedItems[key] || []).forEach(item => nonVegSelections.push(`${meal}: ${item}`));
          });
      }
      await api('/api/bookings/dining-plan', { 
        method: 'POST', 
        body: JSON.stringify({ 
          bookingId: Number(localStorage.getItem('bookingId')), 
          vegCount,
          nonVegCount,
          jainCount: isJain ? vegCount : 0,
          vegPackage: 'Veg Package', 
          nonVegPackage: 'Non-Veg Package', 
          vegSelections,
          nonVegSelections,
          jain: isJain,
          specialRequests
        }) 
      });
      navigate('/guest/summary-payment');
    } catch (error) { 
      alert(error.message); 
    }
  };

  const renderMenuSection = (categoryKey, section, isVegetarianCard) => {
    const uniqueKey = isVegetarianCard ? `veg_${categoryKey}` : `nonveg_${categoryKey}`;
    return (
      <div key={categoryKey} style={styles.mealSection}>
        <div style={styles.mealSectionTitle}>
          <span>{section.title}</span>
          {section.limit && (
            <span style={styles.selectionLimitTag}>Select Any {section.limit === 2 ? 'Two' : 'One'}</span>
          )}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {section.items.map((item) => {
            const isSelected = (selectedItems[uniqueKey] || []).includes(item.name) || !section.limit;
            const showJainLabel = isVegetarianCard && isJain && !item.name.includes("Water") && !item.name.includes("Fruits");
            return (
              <div 
                key={item.name} 
                onClick={() => handleItemSelect(uniqueKey, item.name, section.limit)}
                style={{
                  ...styles.menuItemRow,
                  ...(isSelected ? styles.menuItemRowSelected : {})
                }}
              >
                <div style={styles.itemInfoGroup}>
                  {item.image && (
                    <img src={item.image} alt={item.name} style={{
                      ...styles.itemThumbnail,
                      ...(isSelected ? styles.itemThumbnailActive : {})
                    }} />
                  )}
                  <span style={{
                    ...styles.itemName,
                    ...(showJainLabel ? styles.jainAlteredText : {})
                  }}>
                    {item.name} {showJainLabel ? " (Jain)" : ""}
                  </span>
                </div>
                
                {section.limit ? (
                  <div style={{
                    ...styles.checkboxIndicator,
                    ...(isSelected ? styles.checkboxIndicatorActive : {})
                  }}>
                    {isSelected ? '✓' : ''}
                  </div>
                ) : (
                  <span style={styles.fixedTag}>Included</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const isFormComplete = validateSelections().length === 0;

  return (
    <div style={styles.pageContainer}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400..700;1,400..700&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Plus Jakarta Sans', sans-serif; }

        /* Media Queries for Mobile Responsiveness */
        @media (max-width: 1200px) {
          .dashboard-grid {
            grid-template-columns: 1fr 1fr !important;
          }
          .sidebar-column {
            grid-column: span 2;
          }
        }

        @media (max-width: 768px) {
          .main-content {
            padding: 20px 16px 40px 16px !important;
          }
          .hero-title {
            font-size: 26px !important;
          }
          .eater-config-card {
            padding: 16px !important;
            flex-direction: column !important;
            align-items: flex-start !important;
          }
          .eater-inputs-row {
            flex-direction: column !important;
            align-items: flex-start !important;
            width: 100% !important;
            gap: 16px !important;
          }
          .group-volume-box {
            border-right: none !important;
            border-bottom: 1px solid rgba(255, 255, 255, 0.1) !important;
            padding-right: 0 !important;
            padding-bottom: 12px !important;
            width: 100% !important;
          }
          .dashboard-grid {
            grid-template-columns: 1fr !important;
          }
          .sidebar-column {
            grid-column: span 1 !important;
          }
          .counter-group {
            width: 100% !important;
            justify-content: space-between !important;
          }
        }
      `}</style>
      <main style={styles.mainContent} className="main-content">
        
        <div style={styles.stepHeader}>
          <div style={styles.stepLabel}>
            <span style={styles.goldText}>STEP 3</span> <span style={styles.mutedText}>OF 4</span>
          </div>
          <div style={styles.progressTrack}>
            <div style={{ ...styles.progressSegment, width: '25%', background: '#DFB76C' }}></div>
            <div style={{ ...styles.progressSegment, width: '25%', background: '#DFB76C' }}></div>
            <div style={{ ...styles.progressSegment, width: '25%', background: '#DFB76C' }}></div>
            <div style={{ ...styles.progressSegment, width: '25%', background: 'rgba(255,255,255,0.15)' }}></div>
          </div>
        </div>
        <h1 style={styles.heroTitle} className="hero-title">Welcome, {profile.firstName || "Guest"}</h1>
        <p style={styles.heroSubtitle}>Customize and configure your curated meal pack choices from our resort kitchen.</p>
        
        <div style={styles.eaterConfigCard} className="eater-config-card">
          <div style={styles.eaterConfigLeft}>
            <span style={styles.eaterConfigTitle}>GROUP DIETARY SPLIT</span>
            <span style={styles.eaterConfigSubtitle}>Distribute your fixed head count into diet plans below.</span>
          </div>
          
          <div style={styles.eaterInputsRow} className="eater-inputs-row">
            {/* Displaying Fixed Total Guests */}
            <div style={styles.groupVolumeBox} className="group-volume-box">
                <span style={{ fontSize: '11px', color: '#DFB76C', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: '700' }}>Group Volume</span>
                <span style={styles.whiteText}>{totalGuests} Head(s) Total</span>
            </div>
            <div style={styles.counterGroup} className="counter-group">
              <span style={styles.counterLabel}>🌱 Vegetarian Guests:</span>
              <div style={styles.counterControls}>
                <button 
                  style={styles.counterBtn} 
                  onClick={() => setVegCount(Math.max(0, vegCount - 1))}
                >-</button>
                <span style={styles.counterValue}>{vegCount}</span>
                <button 
                  style={styles.counterBtn} 
                  onClick={() => {
                    if (vegCount + nonVegCount < totalGuests) setVegCount(vegCount + 1);
                  }}
                >+</button>
              </div>
            </div>
            <div style={styles.counterGroup} className="counter-group">
              <span style={styles.counterLabel}>🍗 Non-Vegetarian Guests:</span>
              <div style={styles.counterControls}>
                <button 
                  style={styles.counterBtn} 
                  onClick={() => setNonVegCount(Math.max(0, nonVegCount - 1))}
                >-</button>
                <span style={styles.counterValue}>{nonVegCount}</span>
                <button 
                  style={styles.counterBtn} 
                  onClick={() => {
                    if (vegCount + nonVegCount < totalGuests) setNonVegCount(nonVegCount + 1);
                  }}
                >+</button>
              </div>
            </div>
          </div>
          
          {/* Visual feedback if counts don't add up */}
          {(vegCount + nonVegCount !== totalGuests) && (
            <div style={{ width: '100%', marginTop: '10px', fontSize: '12px', color: '#ff6b6b', fontWeight: '600', textAlign: 'right' }}>
              ⚠️ Split does not match Group Volume. Please assign {totalGuests - (vegCount + nonVegCount)} more guest(s).
            </div>
          )}
        </div>

        <div style={styles.dashboardGrid} className="dashboard-grid">
          
          <section style={{
            ...styles.glassCard,
            ...(vegCount === 0 ? styles.disabledCard : {})
          }}>
            <div style={styles.cardHeader}>
              <div style={styles.cardHeaderLeft}>
                <span style={styles.iconContainer}>🌱</span>
                <div>
                  <h2 style={styles.cardTitle}>VEGETARIAN SELECTIONS</h2>
                  <span style={styles.cardSubtext}>
                    {vegCount > 0 ? `Configuring menu for ${vegCount} guest(s)` : "No Veg Eaters Added"}
                  </span>
                </div>
              </div>
              
              <div 
                style={styles.jainSwitchContainer}
                onClick={() => vegCount > 0 && setIsJain(!isJain)}
              >
                <span style={styles.jainLabel}>JAIN MENU</span>
                <div style={{
                  ...styles.switchTrack,
                  backgroundColor: isJain && vegCount > 0 ? '#DFB76C' : 'rgba(255, 255, 255, 0.15)'
                }}>
                  <div style={{
                    ...styles.switchThumb,
                    transform: isJain && vegCount > 0 ? 'translateX(14px)' : 'translateX(0px)'
                  }} />
                </div>
              </div>
            </div>
            <div style={styles.menuScrollContainer}>
              {Object.keys(vegMenu).map(key => renderMenuSection(key, vegMenu[key], true))}
            </div>
          </section>

          <section style={{
            ...styles.glassCard,
            ...(nonVegCount === 0 ? styles.disabledCard : {})
          }}>
            <div style={styles.cardHeader}>
              <div style={styles.cardHeaderLeft}>
                <span style={styles.iconContainer}>🍗</span>
                <div>
                  <h2 style={styles.cardTitle}>NON-VEGETARIAN SELECTIONS</h2>
                  <span style={styles.cardSubtext}>
                    {nonVegCount > 0 ? `Configuring menu for ${nonVegCount} guest(s)` : "No Non-Veg Eaters Added"}
                  </span>
                </div>
              </div>
            </div>
            <div style={styles.menuScrollContainer}>
              {Object.keys(nonVegMenu).map(key => renderMenuSection(key, nonVegMenu[key], false))}
            </div>
          </section>

          <section style={styles.sidebarColumn} className="sidebar-column">
            <div style={styles.glassCard}>
              <h3 style={styles.timelineMainTitle}>YOUR NEXT STEPS</h3>
              
              <div style={styles.timelineContainer}>
                <div style={styles.timelineItem}>
                  <div style={styles.timelineLeft}>
                    <div style={{...styles.timelineBadge, background: '#DFB76C', color: '#000'}}>1</div>
                  </div>
                  <div style={styles.timelineRight}>
                    <div style={styles.timelineStepTitle}>GUEST VERIFICATION (DONE)</div>
                  </div>
                </div>
                <div style={{...styles.timelineItem, marginTop: '20px'}}>
                  <div style={styles.timelineLeft}>
                    <div style={{...styles.timelineBadge, background: '#DFB76C', color: '#000'}}>2</div>
                  </div>
                  <div style={styles.timelineRight}>
                    <div style={styles.timelineStepTitle}>TRIP & GROUP CONFIGURATION (DONE)</div>
                  </div>
                </div>
                <div style={{...styles.timelineItem, marginTop: '20px'}}>
                  <div style={styles.timelineLeft}>
                    <div style={{...styles.timelineBadge, border: '2px solid #DFB76C', color: '#DFB76C', background: 'transparent'}}>3</div>
                  </div>
                  <div style={styles.timelineRight}>
                    <div style={{...styles.timelineStepTitle, color: '#DFB76C'}}>DINING CONFIGURATION (CURRENT)</div>
                  </div>
                </div>
                <div style={{...styles.timelineItem, marginTop: '20px'}}>
                  <div style={styles.timelineLeft}>
                    <div style={{...styles.timelineBadge, background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.3)', border: '1px solid rgba(255,255,255,0.1)'}}>4</div>
                  </div>
                  <div style={styles.timelineRight}>
                    <div style={{...styles.timelineStepTitle, color: 'rgba(255,255,255,0.4)'}}>SUMMARY & AUTHORIZATION</div>
                  </div>
                </div>
              </div>
              <div style={{ marginTop: '20px' }}>
                <label style={{ ...styles.timelineStepTitle, display: 'block', marginBottom: '8px', color: 'rgba(255,255,255,0.7)' }}>
                  SPECIAL REQUESTS <span style={{ opacity: 0.5 }}>(optional)</span>
                </label>
                <textarea
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  placeholder="Allergies, spice preference, birthday cake, anything the kitchen should know…"
                  rows={3}
                  style={{
                    width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.15)',
                    borderRadius: '8px', color: '#fff', padding: '10px 12px', fontSize: '0.85rem',
                    fontFamily: 'inherit', resize: 'vertical', boxSizing: 'border-box'
                  }}
                />
              </div>
              <button 
                onClick={saveDiningPlan}
                style={{
                  ...styles.primaryGoldBtn,
                  ...(!isFormComplete ? styles.disabledBtn : {})
                }}
              >
                PROCEED TO SUMMARY REVIEW
                <span style={styles.btnSubtext}>
                  {isFormComplete ? '(Verify Selection Details)' : '(Fill All Active Menus)'}
                </span>
              </button>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

const styles = {
  pageContainer: { minHeight: '100vh', backgroundImage: `linear-gradient(rgba(10, 10, 10, 0.86), rgba(15, 15, 15, 0.95)), url(${bgImg})`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundAttachment: 'fixed', color: '#bfae99', backgroundColor: '#0a0a0a' },
  goldText: { color: '#DFB76C' },
  whiteText: { color: '#ffffff', fontSize: '13px', fontWeight: '600' },
  mutedText: { color: 'rgba(255, 255, 255, 0.4)' },
  mainContent: { padding: '30px 45px 50px 45px', maxWidth: '1600px', margin: '0 auto' },
  stepHeader: { display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '15px' },
  stepLabel: { fontSize: '12px', fontWeight: '700', letterSpacing: '1.5px' },
  progressTrack: { display: 'flex', gap: '6px', flex: '1', maxWidth: '300px' },
  progressSegment: { height: '3px', borderRadius: '2px' },
  heroTitle: { fontFamily: "'Playfair Display', serif", color: '#ffffff', fontSize: '36px', fontWeight: '400', marginBottom: '8px' },
  heroSubtitle: { fontSize: '14px', color: 'rgba(255, 255, 255, 0.6)', marginBottom: '30px' },
  
  eaterConfigCard: { background: 'rgba(22, 22, 22, 0.85)', backdropFilter: 'blur(16px)', border: '1px solid rgba(223, 183, 108, 0.15)', borderRadius: '16px', padding: '20px 30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', marginBottom: '30px' },
  eaterConfigLeft: { display: 'flex', flexDirection: 'column', gap: '4px' },
  eaterConfigTitle: { fontSize: '13px', color: '#DFB76C', fontWeight: '700', letterSpacing: '1px' },
  eaterConfigSubtitle: { fontSize: '12px', color: 'rgba(255, 255, 255, 0.5)' },
  eaterInputsRow: { display: 'flex', gap: '30px', alignItems: 'center', flexWrap: 'wrap' },
  groupVolumeBox: { display: 'flex', flexDirection: 'column', paddingRight: '20px', borderRight: '1px solid rgba(255,255,255,0.1)', gap: '4px' },
  counterGroup: { display: 'flex', alignItems: 'center', gap: '12px' },
  counterLabel: { fontSize: '13px', color: '#ffffff', fontWeight: '500' },
  counterControls: { display: 'flex', alignItems: 'center', background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', overflow: 'hidden' },
  counterBtn: { background: 'transparent', border: 'none', color: '#DFB76C', fontSize: '18px', width: '32px', height: '32px', cursor: 'pointer', outline: 'none', transition: 'background-color 0.2s' },
  counterValue: { width: '36px', textAlign: 'center', color: '#ffffff', fontSize: '14px', fontWeight: '600' },
  dashboardGrid: { display: 'grid', gridTemplateColumns: '1.1fr 1.1fr 0.8fr', gap: '24px', alignItems: 'start' },
  glassCard: { position: 'relative', background: 'rgba(22, 22, 22, 0.65)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255, 255, 255, 0.06)', borderRadius: '16px', padding: '24px', transition: 'all 0.3s ease' },
  disabledCard: { opacity: 0.25, pointerEvents: 'none' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '16px', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' },
  cardHeaderLeft: { display: 'flex', gap: '12px', alignItems: 'center' },
  iconContainer: { fontSize: '18px' },
  cardTitle: { fontSize: '13px', color: 'rgba(255, 255, 255, 0.9)', fontWeight: '700', letterSpacing: '0.5px' },
  cardSubtext: { fontSize: '11px', color: 'rgba(255, 255, 255, 0.4)' },
  
  menuScrollContainer: { display: 'flex', flexDirection: 'column', gap: '26px' },
  mealSection: { display: 'flex', flexDirection: 'column', gap: '10px' },
  mealSectionTitle: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', color: '#DFB76C', fontWeight: '700', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '4px' },
  selectionLimitTag: { fontSize: '10px', fontWeight: '500', color: 'rgba(255, 255, 255, 0.4)', textTransform: 'none', background: 'rgba(255,255,255,0.04)', padding: '2px 8px', borderRadius: '4px' },
  
  menuItemRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.04)', borderRadius: '8px', cursor: 'pointer', transition: 'all 0.2s ease' },
  menuItemRowSelected: { borderColor: '#DFB76C', background: 'rgba(223, 183, 172, 0.03)' },
  
  itemInfoGroup: { display: 'flex', alignItems: 'center', gap: '14px' },
  itemThumbnail: { width: '45px', height: '45px', borderRadius: '6px', objectFit: 'cover', opacity: 0.7, border: '1px solid rgba(255,255,255,0.1)' },
  itemThumbnailActive: { opacity: 1, borderColor: '#DFB76C' },
  itemName: { fontSize: '13px', color: 'rgba(255, 255, 255, 0.75)', fontWeight: '400' },
  jainAlteredText: { color: '#DFB76C', fontWeight: '500' },
  fixedTag: { fontSize: '10px', color: 'rgba(255, 255, 255, 0.25)', textTransform: 'uppercase', fontWeight: '600', letterSpacing: '0.5px' },
  checkboxIndicator: { width: '16px', height: '16px', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', color: 'transparent', transition: 'all 0.15s ease' },
  checkboxIndicatorActive: { background: '#DFB76C', borderColor: '#DFB76C', color: '#0c0c0c', fontWeight: '700' },
  
  jainSwitchContainer: { display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(223, 183, 108, 0.06)', padding: '5px 12px', borderRadius: '20px', border: '1px solid rgba(223, 183, 108, 0.15)', cursor: 'pointer' },
  jainLabel: { fontSize: '10px', fontWeight: '700', color: '#DFB76C', letterSpacing: '0.8px' },
  switchTrack: { position: 'relative', width: '32px', height: '18px', borderRadius: '20px', padding: '3px', transition: 'background-color 0.3s ease' },
  switchThumb: { width: '12px', height: '12px', background: '#ffffff', borderRadius: '50%', transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)' },
  sidebarColumn: { display: 'flex', flexDirection: 'column', gap: '24px' },
  timelineMainTitle: { fontSize: '12px', color: '#ffffff', fontWeight: '700', letterSpacing: '0.5px' },
  timelineContainer: { display: 'flex', flexDirection: 'column', marginTop: '20px', marginBottom: '30px' },
  timelineItem: { display: 'flex', gap: '16px', alignItems: 'center' },
  timelineLeft: { display: 'flex', flexDirection: 'column', alignItems: 'center' },
  timelineBadge: { width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: '700' },
  timelineRight: { display: 'flex', alignItems: 'center', flex: 1 },
  timelineStepTitle: { fontSize: '12px', fontWeight: '700', color: '#ffffff', letterSpacing: '0.5px' },
  primaryGoldBtn: { background: '#DFB76C', color: '#0e0e0e', border: 'none', borderRadius: '8px', padding: '14px 20px', fontSize: '12px', fontWeight: '700', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: '100%', transition: 'all 0.2s ease' },
  disabledBtn: { background: 'rgba(223, 183, 108, 0.15)', color: 'rgba(255, 255, 255, 0.25)', border: '1px dashed rgba(223, 183, 108, 0.35)', cursor: 'not-allowed' },
  btnSubtext: { fontSize: '10px', fontWeight: '500', opacity: 0.8, marginTop: '2px' }
};