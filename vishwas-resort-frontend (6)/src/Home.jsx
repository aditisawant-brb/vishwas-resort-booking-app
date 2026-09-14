import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Link as ScrollLink } from "react-scroll";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination } from "swiper/modules";
import { FaInstagram, FaFacebookF, FaUserShield } from "react-icons/fa";
import { api, mediaUrl, isVideoPath } from "./api";

// Import Bootstrap to instantly fix the column layouts!
import "bootstrap/dist/css/bootstrap.min.css";

// Swiper CSS
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

// Component CSS Imports
import "./components/Navbar.css";
import "./components/Hero.css";
import "./components/AboutSection.css";
import "./components/Amenities.css";
import "./components/GalleryPreview.css";
import "./components/Reviews.css";
import "./components/CTASection.css";
import "./components/Footer.css";

// Image Imports
import logo from "./assets/logo.jpg";
import aboutImg from "./assets/about.jpg";
import amenityPool from "./assets/pool.jpg";
import villa from "./assets/villa.jpg";
import amenityFood from "./assets/food.jpg";
import amenityDairy from "./assets/dairy.jpg";
import nature from "./assets/nature.jpg";
import bonfire from "./assets/bonfire.jpg";

// Gallery Image Imports
import night from "./assets/night_time.jpg";
import galleryPool from "./assets/pool2.jpg";
import room1 from "./assets/room1.jpg";
import room2 from "./assets/room2.jpg";
import room3 from "./assets/room4.jpg";
import walking from "./assets/walking.jpg";

// =========================================================
// NAV BAR COMPONENT
// =========================================================
function Navbar() {
  // Added state to control the mobile menu
  const [isOpen, setIsOpen] = useState(false);

  // Function to close the menu when a link is clicked
  const closeNav = () => setIsOpen(false);

  return (
    <nav className="navbar navbar-expand-lg navbar-light custom-navbar fixed-top">
      <div className="container">
        {/* Logo */}
        <ScrollLink
          to="home"
          smooth={true}
          duration={700}
          offset={-80}
          className="navbar-brand d-flex align-items-center"
          style={{ cursor: "pointer" }}
          onClick={closeNav}
        >
          <img src={logo} alt="Vishwas Resort" className="logo-img" />
          <span className="logo-text ms-2">Vishwas Resort</span>
        </ScrollLink>

        {/* Mobile Toggle (Fixed with React onClick instead of data-bs-toggle) */}
        <button
          className="navbar-toggler"
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Navigation Links - Dynamically apply "show" class */}
        <div className={`collapse navbar-collapse ${isOpen ? "show" : ""}`} id="navbarNav">
          <ul className="navbar-nav ms-auto align-items-lg-center">
            <li className="nav-item">
              <ScrollLink
                to="home"
                spy={true}
                smooth={true}
                offset={-90}
                duration={600}
                activeClass="active"
                className="nav-link"
                style={{ cursor: "pointer" }}
                onClick={closeNav}
              >
                Home
              </ScrollLink>
            </li>
            <li className="nav-item">
              <ScrollLink
                to="about"
                spy={true}
                smooth={true}
                offset={-90}
                duration={600}
                activeClass="active"
                className="nav-link"
                style={{ cursor: "pointer" }}
                onClick={closeNav}
              >
                About
              </ScrollLink>
            </li>
            <li className="nav-item">
              <ScrollLink
                to="amenities"
                spy={true}
                smooth={true}
                offset={-90}
                duration={600}
                activeClass="active"
                className="nav-link"
                style={{ cursor: "pointer" }}
                onClick={closeNav}
              >
                Amenities
              </ScrollLink>
            </li>
            <li className="nav-item">
              <ScrollLink
                to="gallery"
                spy={true}
                smooth={true}
                offset={-90}
                duration={600}
                activeClass="active"
                className="nav-link"
                style={{ cursor: "pointer" }}
                onClick={closeNav}
              >
                Gallery
              </ScrollLink>
            </li>
            <li className="nav-item">
              <ScrollLink
                to="reviews"
                spy={true}
                smooth={true}
                offset={-90}
                duration={600}
                activeClass="active"
                className="nav-link"
                style={{ cursor: "pointer" }}
                onClick={closeNav}
              >
                Reviews
              </ScrollLink>
            </li>
            <li className="nav-item ms-lg-3">
              <Link to="/guest/login" className="book-btn" onClick={closeNav}>
                BOOK NOW
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}

// =========================================================
// MAIN HOME PAGE COMPONENT
// =========================================================
function Home() {
  // Data Arrays
  const amenities = [
    {
      title: "Private Pool",
      description: "Relax in our private swimming pool surrounded by lush greenery and peaceful surroundings.",
      image: amenityPool,
    },
    {
      title: "Luxury Villa",
      description: "Enjoy complete privacy, spacious rooms and a memorable stay with your loved ones.",
      image: villa,
    },
    {
      title: "Farm Fresh Meals",
      description: "Taste authentic homemade food prepared using fresh vegetables and traditional recipes.",
      image: amenityFood,
    },
    {
      title: "Organic A2 Dairy",
      description: "Experience the purity of fresh Gir Cow A2 dairy products from Vishwas Organic Dairy.",
      image: amenityDairy,
    },
    {
      title: "Reconnect with Nature",
      description: "Escape city life and immerse yourself in greenery, fresh air and peaceful mornings.",
      image: nature,
    },
    {
      title: "Bonfire & Games",
      description: "Spend unforgettable evenings with bonfires, games and quality moments together.",
      image: bonfire,
    },
  ];

  const galleryData = [
    {
      id: 1,
      title: "The Resort After Sunset",
      image: night,
      description: "As evening falls, Vishwas Resort transforms into a peaceful retreat illuminated by warm lights and surrounded by nature.",
      hostMessage: "Welcome! This is my favourite place in the resort. Around sunset, the lights come alive and the atmosphere becomes incredibly peaceful."
    },
    {
      id: 2,
      title: "Private Swimming Pool",
      image: galleryPool,
      description: "Relax beside our private swimming pool or spend quality time with family enjoying the refreshing water.",
      hostMessage: "Families usually spend their afternoons here. During summer, this becomes everyone's favourite spot."
    },
    {
      id: 3,
      title: "Luxury Rooms",
      images: [room1, room2, room3],
      description: "Our spacious and comfortable rooms are designed to give you a peaceful and relaxing stay surrounded by nature.",
      hostMessage: "Each room has been designed to feel just like home. Comfortable beds, clean interiors and peaceful surroundings."
    },
    {
      id: 4,
      title: "Homestyle Dining",
      image: amenityFood,
      description: "Enjoy delicious home-cooked meals prepared with fresh ingredients and traditional flavours.",
      hostMessage: "Our kitchen prepares fresh meals every day using quality ingredients. Don't miss our authentic breakfast."
    },
    {
      id: 5,
      title: "Nature Walk",
      image: walking,
      description: "Walk through lush greenery, breathe fresh air and reconnect with nature in a calm environment.",
      hostMessage: "Early mornings here are beautiful. You can hear birds chirping while enjoying a peaceful walk."
    },
    {
      id: 6,
      title: "Farm Fresh A2 Dairy",
      image: amenityDairy,
      description: "Taste fresh milk, chaas and pure A2 ghee made from our own Gir cows, bringing authentic farm freshness to every meal.",
      hostMessage: "Our Gir cows are part of the Vishwas family. Their fresh milk is used to prepare the dairy products served at the resort."
    }
  ];

  // Gallery slider state
  const [activeSlide, setActiveSlide] = useState(0);
  const [showGuide, setShowGuide] = useState(false);
  const swiperRef = useRef(null);

  const handleContinue = () => {
    setShowGuide(false);
    if (swiperRef.current) {
      swiperRef.current.slideNext();
    }
  };

  // Reviews grid state
  const [reviewsData, setReviewsData] = useState([]);
  const [reviewsLoaded, setReviewsLoaded] = useState(false);

  useEffect(() => {
    api('/api/reviews/approved')
      .then(reviews => { setReviewsData(reviews || []); })
      .catch(() => { setReviewsData([]); })
      .finally(() => setReviewsLoaded(true));
  }, []);

  return (
    <div style={{ overflowX: "hidden" }}>
      {/* Dynamic Navbar */}
      <Navbar />

      {/* ==========================================
                      HERO SECTION
      ========================================== */}
      <section id="home" className="hero-section">
        <div className="hero-overlay">
          <div className="container">
            <div className="row hero-row">
              <div className="col-lg-7">
                <a
                  href="https://www.google.com/maps?q=18.957882,73.363228"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hero-location"
                >
                  📍 Karjat, Maharashtra
                </a>
                <h1 className="hero-title">
                  Escape.<br />Breathe.<br />
                  <span className="hero-highlight">Reconnect.</span>
                </h1>
                <p className="hero-description">
                  Leave the city's chaos behind and experience the serenity
                  of Vishwas Resort. Relax in luxurious rooms, unwind by
                  the private swimming pool, savour authentic farm-fresh
                  meals and create unforgettable memories surrounded by
                  nature.
                </p>
                <div className="hero-buttons">
                  <Link to="/guest/login" className="btn hero-btn">
                    Book Your Escape
                  </Link>
                  <ScrollLink to="gallery" smooth={true} duration={600} className="btn hero-outline-btn" style={{ cursor: "pointer" }}>
                    Take a Virtual Tour
                  </ScrollLink>
                </div>
                <div className="scroll-indicator">
                  <span><b>Scroll to Discover</b></span>
                  <div className="mouse">
                    <div className="wheel"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==========================================
                      ABOUT SECTION
      ========================================== */}
      <section id="about" className="about-section">
        <div className="container">
          <div className="row align-items-center gy-5">
            <div className="col-lg-5 text-center">
              <img src={aboutImg} alt="Vishwas Resort" className="about-image img-fluid" />
            </div>
            <div className="col-lg-7">
              <span className="about-tag">ABOUT VISHWAS RESORT</span>
              <h2 className="about-heading">
                Where Nature,<br />Authenticity &<br />Comfort Come Together
              </h2>
              <p className="about-description">
                Nestled amidst lush greenery, <strong> Vishwas Resort </strong> is more than just a destination—it's a place where families, friends and nature come together to create unforgettable memories.
              </p>
              <p className="about-description">
                Rooted in the values of <strong> Vishwas Organic A2 Dairy</strong>, we believe in purity, authenticity and a healthier way of living. From fresh dairy products to wholesome homemade meals, every experience reflects our commitment to natural living.
              </p>
              <p className="about-description">
                Wake up to birdsong, spend your day by the pool, enjoy open green spaces, savour organic flavours, and rediscover the peace that city life often leaves behind.
              </p>
              <div className="features">
                <div className="feature-card">🌿 Organic Lifestyle</div>
                <div className="feature-card">🥛 Fresh A2 Dairy Products</div>
                <div className="feature-card">🏊 Private Swimming Pool</div>
                <div className="feature-card">🌳 Surrounded by Nature</div>
                <div className="feature-card">🍽 Farm Fresh Homemade Food</div>
                <div className="feature-card">⚽ Indoor & Outdoor Activities</div>
              </div>
              <Link to="/guest/login" className="btn about-btn mt-5">
                Plan Your Escape
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ==========================================
                      AMENITIES SECTION
      ========================================== */}
      <section id="amenities" className="amenities-section">
        <div className="container">
          <div className="text-center mb-5">
            <p className="section-tag">EXPERIENCES</p>
            <h2 className="section-heading">Experience The Best Of Vishwas Resort</h2>
            <p className="section-description">
              Every experience is thoughtfully crafted to help you relax, reconnect with nature and create unforgettable memories.
            </p>
          </div>
          <div className="row g-4">
            {amenities.map((item, index) => (
              <div className="col-lg-4 col-md-6" key={index}>
                <div className="amenity-card">
                  <img src={item.image} alt={item.title} className="amenity-image" />
                  <div className="amenity-overlay">
                    <div className="amenity-content">
                      <h3>{item.title}</h3>
                      <p>{item.description}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==========================================
                      GALLERY SECTION
      ========================================== */}
      <section id="gallery" className="gallery-section">
        <div className="gallery-heading">
          <span className="gallery-tag">VIRTUAL RESORT TOUR</span>
          <h2>Explore Vishwas Resort</h2>
          <p>
            Every corner of Vishwas Resort has a story. Swipe through the gallery and discover the beautiful experiences waiting for you.
          </p>
        </div>
        <Swiper
          onSwiper={(swiper) => { swiperRef.current = swiper; }}
          modules={[Navigation, Pagination]}
          navigation
          pagination={{ clickable: true }}
          slidesPerView={1}
          spaceBetween={0}
          speed={900}
          loop={true}
          onSlideChange={(swiper) => {
            setActiveSlide(swiper.realIndex);
            setShowGuide(false);
          }}
          className="gallerySwiper"
        >
          {galleryData.map((item, index) => (
            <SwiperSlide key={item.id}>
              <div
                className="gallery-slide"
                style={{
                  backgroundImage: `linear-gradient(rgba(0,0,0,0), rgba(0,0,0,.55)),url(${item.image || item.images[0]})`
                }}
              >
                <div className="slide-progress">
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <span className="progress-divider">/</span>
                  <span>{String(galleryData.length).padStart(2, "0")}</span>
                </div>
                <div className="slide-content">
                  <p className="slide-tag">VISHWAS RESORT</p>
                  <h2>{item.title}</h2>
                  <p>{item.description}</p>
                </div>
                <div className="guide-button" onClick={() => setShowGuide(!showGuide)}>
                  <div className="guide-ring">
                    <img src="/host.png" alt="Host" />
                  </div>
                  <div className="guide-tooltip">💬 Need a Tour?</div>
                </div>
                {/* Added responsive maxWidth to the guide-popup so it doesn't break mobile view */}
                {showGuide && activeSlide === index && (
                  <div className="guide-popup" style={{ maxWidth: "90vw", zIndex: 10 }}>
                    <div className="guide-top">
                      <img src="/host.png" alt="Host" className="guide-avatar" />
                      <div>
                        <h4>Your Resort Host</h4>
                        <span>Welcome to Vishwas Resort</span>
                      </div>
                    </div>
                    <p>{item.hostMessage}</p>
                    <button className="guide-btn" onClick={handleContinue}>
                      Continue Exploring →
                    </button>
                  </div>
                )}
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </section>

      {/* ==========================================
                      REVIEWS SECTION
      ========================================== */}
      <section id="reviews" className="reviews-section">
        <div className="container">
          <div className="text-center">
            <p className="review-tag">GUEST EXPERIENCES</p>
            <h2 className="review-heading">Loved By Families Across Maharashtra</h2>
            <p className="review-subtitle">
              Every stay leaves behind a beautiful memory. Here's what some of our guests had to say.
            </p>
          </div>
          {reviewsData.length > 0 && (
            <div className="rating-summary">
              <h3>⭐ {(reviewsData.reduce((sum, r) => sum + (r.rating || 0), 0) / reviewsData.length).toFixed(1)} / 5</h3>
              <p>Based on {reviewsData.length} Guest Review{reviewsData.length === 1 ? '' : 's'}</p>
            </div>
          )}
          {!reviewsLoaded ? (
            <p className="text-center" style={{ opacity: 0.7 }}>Loading reviews…</p>
          ) : reviewsData.length === 0 ? (
            <p className="text-center" style={{ opacity: 0.7 }}>Guest reviews will appear here soon.</p>
          ) : (
            <div className="review-grid">
              {reviewsData.map((r) => (
                <div className="review-card" key={r.id}>
                  <div className="stars">{"⭐".repeat(r.rating || 0)}</div>
                  <p className="review-text">"{r.review}"</p>

                  {Array.isArray(r.mediaPaths) && r.mediaPaths.length > 0 && (
                    <div className="review-media-grid">
                      {r.mediaPaths.map((path, i) => (
                        isVideoPath(path) ? (
                          <video key={i} src={mediaUrl(path)} controls className="review-media-item" />
                        ) : (
                          <img key={i} src={mediaUrl(path)} alt={`${r.name} attachment ${i + 1}`} className="review-media-item" loading="lazy" />
                        )
                      ))}
                    </div>
                  )}

                  <h4>{r.name}</h4>
                  {r.city && <span>{r.city}</span>}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ==========================================
                      CTA SECTION
      ========================================== */}
      <section id="booking" className="cta-section">
        <div className="cta-overlay">
          <div className="container">
            <div className="row justify-content-center">
              <div className="col-lg-9 text-center">
                <p className="cta-tag">YOUR PERFECT GETAWAY AWAITS</p>
                <h2 className="cta-title">
                  Escape the City's Chaos.<br />Discover the Calm of Nature.
                </h2>
                <p className="cta-description">
                  Whether you're planning a peaceful family vacation, a weekend getaway with friends or a special celebration,
                  Vishwas Resort offers everything you need—from luxurious rooms and a private swimming pool to farm-fresh meals,
                  organic dairy and unforgettable evenings under the stars.
                </p>
                <div className="villa-highlight">
                  <h4>🏡 Planning a Group Trip?</h4>
                  <p>
                    <strong>15 or more guests? </strong> Enjoy exclusive access to the <strong> entire villa</strong> for complete privacy and an unforgettable stay.
                  </p>
                </div>
                <div className="cta-features">
                  <div className="feature-item">
                    <span>🏠</span><h6>Entire Villa</h6>
                  </div>
                  <div className="feature-item">
                    <span>🏊</span><h6>Private Pool</h6>
                  </div>
                  <div className="feature-item">
                    <span>🥛</span><h6>Organic Dairy</h6>
                  </div>
                  <div className="feature-item">
                    <span>🌳</span><h6>Nature Escape</h6>
                  </div>
                </div>
                <div className="cta-buttons">
                  <Link to="/guest/login" className="btn btn-success btn-lg px-5 me-3">
                    Reserve Your Stay
                  </Link>
                  <a
                    href="https://wa.me/9820348677?text=Hello%20Vishwas%20Resort!%0A%0AI%20have%20an%20enquiry%20regarding%20your%20resort.%0A%0ADetails:%0A%E2%80%A2%20Number%20of%20Guests:%0A%E2%80%A2%20Preferred%20Visit%20Date:%0A%E2%80%A2%20My%20Question:%0A%0AThank%20you!"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline-light btn-lg px-5"
                  >
                    Contact Us
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==========================================
                      FOOTER
      ========================================== */}
      <footer id="contact" className="footer">
        <div className="container">
          <div className="row gy-5">
            <div className="col-lg-4">
              <h3 className="footer-logo">Vishwas Resort</h3>
              <p className="footer-text">
                Escape the city's chaos and reconnect with nature at Vishwas Resort. Experience luxurious stays, farm-fresh
                meals, organic dairy products and peaceful evenings surrounded by greenery.
              </p>
            </div>
            <div className="col-lg-2">
              <h5 className="footer-heading">Quick Links</h5>
              <ul className="footer-links">
                <li><ScrollLink to="home" smooth={true} offset={-90} style={{ cursor: "pointer" }}>Home</ScrollLink></li>
                <li><ScrollLink to="about" smooth={true} offset={-90} style={{ cursor: "pointer" }}>About</ScrollLink></li>
                <li><ScrollLink to="amenities" smooth={true} offset={-90} style={{ cursor: "pointer" }}>Amenities</ScrollLink></li>
                <li><ScrollLink to="gallery" smooth={true} offset={-90} style={{ cursor: "pointer" }}>Gallery</ScrollLink></li>
                <li><ScrollLink to="booking" smooth={true} offset={-90} style={{ cursor: "pointer" }}>Booking</ScrollLink></li>
              </ul>
            </div>
            <div className="col-lg-3">
              <h5 className="footer-heading">Contact</h5>
              <p>📍 Karjat, Maharashtra</p>
              <p><a href="tel:+919820348677">+91 98203 48677</a></p>
              <p>✉ info@vishwasresort.com</p>
              <a href="https://www.google.com/maps?q=18.957882,73.363228" target="_blank" rel="noopener noreferrer" className="location-btn">
                View on Google Maps →
              </a>
            </div>
            <div className="col-lg-3">
              <h5 className="footer-heading">Follow Us</h5>
              <div className="social-icons">
                <a href="https://www.instagram.com/vishwas_resort/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                  <FaInstagram />
                </a>
                <a href="https://www.facebook.com/people/Vishwas-Resort/61578839624305/?locale=zh_CN#" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                  <FaFacebookF />
                </a>
              </div>
              <div className="footer-quote">
                <p>"We can't wait to welcome you."</p>
                <span>— Vishwas Resort Family</span>
              </div>
            </div>
          </div>
          <hr className="footer-line" />
          <div className="copyright">
            <span>© {new Date().getFullYear()} Vishwas Resort. All Rights Reserved.</span>
            <Link to="/admin/login" className="admin-link" aria-label="Admin Portal">
              <FaUserShield />
              <span>Admin Portal</span>
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Home;