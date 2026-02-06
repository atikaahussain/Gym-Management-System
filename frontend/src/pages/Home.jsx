import React from "react";
import Button from "../components/Button";

const Home = () => {
  return (
    <div className="relative min-h-screen flex flex-row justify-end md:px-32 px-5 bg-[url('./assets/img/hero.jpg')] bg-cover bg-no-repeat">
      <div className="absolute inset-0 bg-black opacity-50 z-0"></div>

      <div className="relative flex flex-col justify-center md:w-1/3 text-center z-10">
        <h1 className="text-8xl font-semibold text-white">Discover your strength!</h1>

        <div className="mt-5 text-center flex justify-center">
          <Button title="Get Started" link="/signup" />
        </div>
      </div>
    </div>
  );
};
export default Home;