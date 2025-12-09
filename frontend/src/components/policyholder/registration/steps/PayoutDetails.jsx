import React from "react";
import { useFormContext } from "react-hook-form";

const PayoutDetails = () => {
  const { register } = useFormContext();

  return (
    <section className="w-full h-full flex flex-col py-10 items-center">
      <h1 className="text-xl py-2 font-semibold">Bank & Payout Information</h1>

      <form className="w-full max-w-4xl gap-6">
        <div className="w-full flex gap-4 rounded">
          <div className="flex flex-col w-full md:w-1/2">
            <label htmlFor="accountHolderName" className="text-sm">Account Holder Name</label>
            <input
              type="text"
              id="accountHolderName"
              name="accountHolderName"
              className="input w-full border rounded p-2"
              required
              {...register("payout.accountHolderName")}
            />
          </div>

          <div className="flex flex-col w-full md:w-1/2">
            <label htmlFor="accountNumber" className="text-sm">Bank Account Number</label>
            <input
              type="text"
              id="accountNumber"
              name="accountNumber"
              className="input w-full border rounded p-2"
              required
              {...register("payout.accountNumber")}
            />
          </div>
        </div>

        <div className="w-full flex gap-4 pt-4 rounded">
          <div className="flex flex-col w-full md:w-1/2">
            <label htmlFor="bankName" className="text-sm">Bank Name</label>
            <input
              type="text"
              id="bankName"
              name="bankName"
              className="input w-full border rounded p-2"
              required
              {...register("payout.bankName")}
            />
          </div>

          <div className="flex flex-col w-full md:w-1/2">
            <label htmlFor="ifscCode" className="text-sm">IFSC Code</label>
            <input
              type="text"
              id="ifscCode"
              name="ifscCode"
              className="input w-full border rounded p-2"
              required
              {...register("payout.ifscCode")}
            />
          </div>
        </div>

        <div className="w-full flex pt-4 rounded">
          <div className="flex flex-col w-full">
            <label htmlFor="branchName" className="text-sm">Bank Branch Name</label>
            <input
              type="text"
              id="branchName"
              name="branchName"
              className="input w-full border rounded p-2"
              required
              {...register("payout.branchName")}
            />
          </div>
        </div>
      </form>
    </section>
  );
};

export default PayoutDetails;
