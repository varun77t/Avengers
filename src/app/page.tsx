import BagDrawer from "@/components/BagDrawer";
import DetailView from "@/components/DetailView";
import Footer from "@/components/Footer";
import Gallery from "@/components/Gallery";
import TileReveal from "@/components/TileReveal";
import Worn from "@/components/Worn";
import Header from "@/components/Header";
import Letters from "@/components/Letters";
import Lookbook from "@/components/Lookbook";
import Newsletter from "@/components/Newsletter";
import RailHero from "@/components/RailHero";
import Toast from "@/components/Toast";
import WholeRail from "@/components/WholeRail";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <RailHero />
        <Lookbook />
        <TileReveal />
        <Worn />
        <Letters />
        <Gallery />
        <WholeRail />
        <Newsletter />
      </main>
      <Footer />
      <DetailView />
      <BagDrawer />
      <Toast />
    </>
  );
}
