import React, { useEffect } from "react";
import { Link } from "react-router-dom";

import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import Footer from "../components/Footer";

import "./Home.css";

import coffeeImg from "../images/coffe.jpg";
import coldDrinkImg from "../images/cold-drink.jpg";
import burgerImg from "../images/burger.jpg";
import dessertImg from "../images/dessert.webp";
import aboutCafeImg from "../images/about-cafe.jpg";
import offerCoffeeImg from "../images/offer-coffe.jpg";
import Category from "./Category";

import HomeProduct from "./HomeProduct";

function Home() {
  useEffect(() => {
    const elements = document.querySelectorAll(".scroll-reveal");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("show");

            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.15,
      },
    );

    elements.forEach((element) => {
      observer.observe(element);
    });

    return () => {
      observer.disconnect();
    };
  }, []);
  return (
    <div className="home-page">
      <Navbar />
      <Hero />
      {/* =========================
          POPULAR Category
      ========================= */}
      <div className="scroll-reveal category-section-reveal">
        <Category />
      </div>
      {/* =========================
          POPULAR PRODUCTS
      ========================= */}
      <div className="scroll-reveal products-section-reveal">
        <HomeProduct />
      </div>
      {/* =========================
          ABOUT
      ========================= */}
      <div className="scroll-reveal">
        <section className="about-section">
          <div className="about-image">
            <img src={aboutCafeImg} alt="Our Cafe" />
          </div>

          <div className="about-content">
            <span>OUR STORY</span>

            <h2>
              More Than Just
              <br />
              <strong>A Cup Of Coffee</strong>
            </h2>

            <p>
              At BrewHub, we believe that a cafe is more than just a place to
              drink coffee. It is a place where people meet, conversations
              happen and memories are created.
            </p>

            <p>
              We serve freshly prepared coffee, delicious food and refreshing
              beverages using quality ingredients.
            </p>

            <Link to="/about" className="about-btn-home">
              Discover Our Story →
            </Link>
          </div>
        </section>
      </div>
      {/* =========================
          SPECIAL OFFER
      ========================= */}
      <div className="scroll-reveal">
        <section className="offer-section">
          <div className="offer-content">
            <span>SPECIAL OFFER</span>

            <h2>
              Coffee + Dessert
              <br />
              <strong>Perfect Combination</strong>
            </h2>

            <p>
              Enjoy your favorite coffee with our delicious dessert at a special
              price.
            </p>

            <Link to="/product" className="offer-btn">
              Order Now →
            </Link>
          </div>

          <div className="offer-image">
            <img src={offerCoffeeImg} alt="Coffee Special Offer" />
          </div>
        </section>
      </div>
      {/* =========================
    WHY CHOOSE US
========================= */}
      <section className="why-section">
        <div className="section-heading">
          <span>WHY BREWHUB?</span>

          <h2>Why Choose Us</h2>

          <p>We care about every cup, every dish and every customer.</p>
        </div>

        <div className="why-grid">
          <div className="why-card">
            <div className="why-image">
              <img src={coffeeImg} alt="Fresh Coffee" />
            </div>

            <div className="why-content">
              <h3>Fresh Coffee</h3>
              <p>Freshly brewed coffee prepared with quality beans.</p>
            </div>
          </div>

          <div className="why-card">
            <div className="why-image">
              <img src={burgerImg} alt="Quality Food" />
            </div>

            <div className="why-content">
              <h3>Quality Food</h3>
              <p>Delicious food made with fresh ingredients.</p>
            </div>
          </div>

          <div className="why-card">
            <div className="why-image">
              <img src={coldDrinkImg} alt="Fast Service" />
            </div>

            <div className="why-content">
              <h3>Fast Service</h3>
              <p>Quick and friendly service for every customer.</p>
            </div>
          </div>

          <div className="why-card">
            <div className="why-image">
              <img src={dessertImg} alt="Made With Love" />
            </div>

            <div className="why-content">
              <h3>Made With Love</h3>
              <p>Every order is prepared with care and passion.</p>
            </div>
          </div>
        </div>
      </section>{" "}
      {/* =========================
    CUSTOMER REVIEWS
========================= */}
      <section className="customer-reviews-section scroll-reveal">
        <div className="reviews-heading">
          <span className="reviews-subtitle">LOVE FROM OUR CUSTOMERS</span>

          <h2>
            What People <span>Say About Us</span>
          </h2>

          <p>
            Every cup has a story. Here is what makes the BrewHub experience
            special.
          </p>
        </div>

        <div className="reviews-grid">
          <div className="review-card">
            <div className="review-top">
              <div className="review-avatar">A</div>
              <div className="review-customer">
                <h3>Alex</h3>
                <span>Demo Review</span>
              </div>
              <span className="review-quote">“</span>
            </div>

            <div className="review-stars" aria-label="5 out of 5 stars">
              ★★★★★
            </div>

            <p>
              The coffee and cozy cafe atmosphere make this a lovely place to
              relax and enjoy a refreshing break.
            </p>

            <div className="review-divider"></div>
            <span className="review-tag">Coffee Lover</span>
          </div>

          <div className="review-card featured-review">
            <div className="review-top">
              <div className="review-avatar">S</div>
              <div className="review-customer">
                <h3>Sam</h3>
                <span>Demo Review</span>
              </div>
              <span className="review-quote">“</span>
            </div>

            <div className="review-stars" aria-label="5 out of 5 stars">
              ★★★★★
            </div>

            <p>
              A great concept for ordering cafe favorites online. The coffee and
              dessert combination sounds perfect for a treat.
            </p>

            <div className="review-divider"></div>
            <span className="review-tag">Cafe Explorer</span>
          </div>

          <div className="review-card">
            <div className="review-top">
              <div className="review-avatar">R</div>
              <div className="review-customer">
                <h3>Riya</h3>
                <span>Demo Review</span>
              </div>
              <span className="review-quote">“</span>
            </div>

            <div className="review-stars" aria-label="5 out of 5 stars">
              ★★★★★
            </div>

            <p>
              I love the idea of having coffee, tasty snacks and desserts
              together in one convenient online cafe experience.
            </p>

            <div className="review-divider"></div>
            <span className="review-tag">Food Enthusiast</span>
          </div>
        </div>

        <div className="reviews-bottom">
          <span className="reviews-heart">♥</span>
          <p>Made with care. Served with love.</p>
        </div>
      </section>
      {/* ================= CAFE GALLERY ================= */}
      <section className="cafe-gallery-section">
        <div className="cafe-gallery-heading">
          <span className="gallery-subtitle">A GLIMPSE OF BREWHUB</span>

          <h2>
            Our Cafe <span>Gallery</span>
          </h2>

          <p>
            A cozy space, freshly brewed coffee, and moments worth remembering.
          </p>
        </div>

        <div className="cafe-gallery-grid">
          <div className="cafe-gallery-card">
            <img
              src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=85"
              alt="Cozy BrewHub style cafe interior"
              loading="lazy"
            />
            <div className="gallery-image-overlay">
              <h3>Our Cozy Space</h3>
              <p>Feel at home with every cup</p>
            </div>
          </div>

          <div className="cafe-gallery-card">
            <img
              src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=85"
              alt="Beautiful modern coffee shop"
              loading="lazy"
            />
            <div className="gallery-image-overlay">
              <h3>Beautiful Interiors</h3>
              <p>Your perfect coffee corner</p>
            </div>
          </div>

          <div className="cafe-gallery-card">
            <img
              src="https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=900&q=85"
              alt="Cafe seating and coffee shop atmosphere"
              loading="lazy"
            />
            <div className="gallery-image-overlay">
              <h3>Good Vibes Only</h3>
              <p>Make every moment special</p>
            </div>
          </div>

          <div className="cafe-gallery-card">
            <img
              src="https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=900&q=85"
              alt="Warm and welcoming cafe atmosphere"
              loading="lazy"
            />
            <div className="gallery-image-overlay">
              <h3>Coffee & Conversations</h3>
              <p>Moments made better together</p>
            </div>
          </div>
        </div>
      </section>
      {/* CTA */}
      <section className="home-cta">
        <div>
          <span>READY TO TASTE?</span>

          <h2>
            Your Perfect Coffee
            <br />
            Is Waiting For You.
          </h2>
        </div>

        <Link to="/product" className="cta-btn">
          Explore Menu →
        </Link>
      </section>
      <Footer />
    </div>
  );
}

export default Home;
