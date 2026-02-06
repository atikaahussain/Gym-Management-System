import React from "react";
import PlansCard from "../components/PlansCard";

const Plans = () => {
  const plansData = [
    {
      title: "Basic",
      price: 200,
      description: "Best option for personal use & for your next fitness journey.",
      features: [
        { text: "Daily complimentary sessions with a personal trainer", available: true },
        { text: "Access to gym facilities during operational hours", available: true },
        { text: "Access to all rooms", available: false },
        { text: "Use of advanced gym equipment", available: false },
      ],
    },
    {
      title: "Premium",
      price: 400,
      description: "Relevant for multiple users, extended gym access.",
      features: [
        { text: "Daily complimentary sessions with a personal trainer", available: true },
        { text: "Access to gym facilities during operational hours", available: true },
        { text: "Access to all rooms", available: true },
        { text: "Use of advanced gym equipment", available: false },
      ],
    },
    {
      title: "VIP",
      price: 800,
      description: "Best for elite members with full access and premium perks.",
      features: [
        { text: "Daily complimentary sessions with a personal trainer", available: true },
        { text: "Access to gym facilities during operational hours", available: true },
        { text: "Access to all rooms", available: true },
        { text: "Use of advanced gym equipment", available: true },
      ],
    },
  ];

  return (
    <section className="  py-8 px-4 mx-auto max-w-screen-xl lg:py-16 lg:px-6">
      <div className="mx-auto max-w-screen-md text-center mb-8 lg:mb-12">
        <h2 className="mb-4 text-4xl tracking-tight font-extrabold text-red-500">
          Gym Membership Plans
        </h2>
        <p className="mb-5 font-light text-slate-400 sm:text-xl">
          Unlock your fitness potential with our tailored membership plans designed to drive results.
        </p>
      </div>
      <div className="space-y-8 lg:grid lg:grid-cols-3 sm:gap-6 xl:gap-10 lg:space-y-0">
        {plansData.map((plan, index) => (
          <PlansCard
            key={index}
            title={plan.title}
            price={plan.price}
            description={plan.description}
            features={plan.features}
          />
        ))}
      </div>
    </section>
  );
};

export default Plans;