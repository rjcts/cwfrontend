
import React from "react";
import { useFormContext } from "react-hook-form";

const AccountSetup = () => {
  const { register } = useFormContext();
  const [confirmPassword, setConfirmPassword] = React.useState("");

  return (
    <section className="w-full h-full flex flex-col py-10 items-center">
      <h1 className="text-xl py-2 font-semibold">Account Setup</h1>

      <form className="w-1/2 flex flex-col gap-3">
        <div className="flex flex-col">
          <label htmlFor="email" className="text-sm">Email ID</label>
          <input
            type="email"
            id="email"
            className="input"
            required
            {...register("account.emailId")}
          />
        </div>

        <div className="flex flex-col">
          <label htmlFor="password" className="text-sm">Password</label>
          <input
            type="password"
            id="password"
            className="input"
            required
            {...register("account.password")}
          />
        </div>

        <div className="flex flex-col">
          <label htmlFor="confirmPassword" className="text-sm">Confirm Password</label>
          <input
            type="password"
            id="confirmPassword"
            className="input"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </div>
      </form>
    </section>
  );
};

export default AccountSetup;
