import React from "react";
import { AiFillCheckCircle, AiFillCloseCircle } from "react-icons/ai";
import Button from "../components/Button";

const PlansCard = ({ title, price, description, features }) => {
  return (
    <div className="flex flex-col p-6 mx-auto max-w-lg text-center text-white  rounded-lg border  shadow xl:p-8">
      <h3 className="mb-4 text-2xl font-semibold text-red-500">{title}</h3>
      <p className="font-light text-slate-400 sm:text-lg">{description}</p>
      <div className="flex justify-center items-baseline my-8">
        <span className="mr-2 text-5xl font-extrabold text-white">${price}</span>
        <span className="text-slate-400">/month</span>
      </div>
      <ul role="list" className="mb-8 space-y-4 text-left">
        {features.map((feature, index) => (
          <li key={index} className="flex items-center space-x-3">
            {feature.available ? (
              <AiFillCheckCircle className="flex-shrink-0 w-5 h-5 text-green-500" />
            ) : (
              <AiFillCloseCircle className="flex-shrink-0 w-5 h-5 text-red-500" />
            )}
            <span className="text-slate-300">{feature.text}</span>
          </li>
        ))}
      </ul>
      <Button
        title="Get Started"
        link="/signup"
        className="text-white bg-red-600 hover:bg-red-700 focus:ring-4 focus:ring-red-200 font-medium rounded-lg text-sm px-5 py-2.5 text-center"
      />
    </div>
  );
};

export default PlansCard;