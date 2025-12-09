
import { useFormContext } from "react-hook-form";

const KycVerification = () => {
  const { register } = useFormContext();

  return (
    <section className="w-full h-full flex flex-col py-10 items-center">
      <h1 className="text-xl py-2 font-semibold">KYC Verification</h1>

      <form className="w-full max-w-4xl gap-6">
        <div className="grid grid-cols-3 gap-4">
          <div className="flex flex-col">
            <label htmlFor="idType" className="text-sm">ID Type</label>
            <select
              id="idType"
              className="input w-full border rounded p-2"
              {...register("kyc.idType")}
            >
              <option value="">Select</option>
              <option value="aadhaar">Aadhaar</option>
              <option value="pan">PAN</option>
              <option value="passport">Passport</option>
            </select>
          </div>

          <div className="flex flex-col">
            <label htmlFor="idNumber" className="text-sm">ID Number</label>
            <input
              type="text"
              id="idNumber"
              className="input w-full border rounded p-2"
              {...register("kyc.idNumber")}
            />
          </div>

          <div className="flex flex-col">
            <label htmlFor="fullNameAsPerId" className="text-sm">Full Name (as per ID)</label>
            <input
              type="text"
              id="fullNameAsPerId"
              className="input w-full border rounded p-2"
              {...register("kyc.fullNameAsPerId")}
            />
          </div>
        </div>
      </form>
    </section>
  );
};

export default KycVerification;
