import React from 'react';
import Header from '../Layout/Header';
import Footer from '../Layout/Footer';
import FlowerSection from '../Flower/FlowerSection';
import HomeMission from './HomeMission';
import HomeVision from './HomeVision';
import HomeGallery from './HomeGallery';
import HomeProjects from './HomeProjects';
import HomeTagsCloud from './HomeTagsCloud';
import HomeTeam from './HomeTeam';
import HomePartners from './HomePartners';
import HomeJoinUs from './HomeJoinUs';
import SideLinks from '../Layout/SideLinks';
import './HomePage.css';

/**
 * Main HomePage component that assembles all sections
 * Matches original pangeya.org.ua site structure and navigation
 */
const HomePage = () => {
  return (
    <div className="home-page" id="home">
      <Header />
      <SideLinks />
      <FlowerSection />
      <section id="mission">
        <HomeMission />
      </section>
      <section id="vision">
        <HomeVision />
      </section>
      <section id="gallery">
        <HomeGallery />
      </section>
      <section id="projects">
        <HomeProjects />
      </section>
      <HomeTagsCloud />
      <section id="team">
        <HomeTeam />
      </section>
      <section id="partners">
        <HomePartners />
      </section>
      <section id="join-us">
        <HomeJoinUs />
      </section>
      <section id="contacts">
        <Footer />
      </section>
    </div>
  );
};

export default HomePage; 