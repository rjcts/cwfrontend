
import React from "react";
import { useFormContext } from "react-hook-form";

const PersonalDetails = () => {
  const { register } = useFormContext();

  return (
    <section className="w-full h-full flex flex-col py-10 items-center">
      <form className="w-full max-w-4xl gap-6">

        {/* Personal Information */}
        <div>
          <h1 className="text-xl text-center py-2 font-semibold">Personal Information</h1>

          <div className="w-full flex gap-4 rounded">
            <div className="flex flex-col w-full md:w-1/3">
              <label htmlFor="firstName" className="text-sm">First Name</label>
              <input
                type="text"
                id="firstName"
                className="input w-full border rounded p-2"
                required
                {...register("personal.name.firstName")}
              />
            </div>

            <div className="flex flex-col w-full md:w-1/3">
              <label htmlFor="middleName" className="text-sm">Middle Name</label>
              <input
                type="text"
                id="middleName"
                className="input w-full border rounded p-2"
                {...register("personal.name.middleName")}
              />
            </div>

            <div className="flex flex-col w-full md:w-1/3">
              <label htmlFor="lastName" className="text-sm">Last Name</label>
              <input
                type="text"
                id="lastName"
                className="input w-full border rounded p-2"
                required
                {...register("personal.name.lastName")}
              />
            </div>
          </div>

          <div className="w-full grid grid-cols-3 gap-4 pt-4 rounded">
            <div className="flex flex-col w-full w-1/2">
              <label htmlFor="dateOfBirth" className="text-sm">Date of Birth</label>
              <input
                type="date"
                id="dateOfBirth"
                className="input w-full border rounded p-2 placeholder:none"
                required
                {...register("personal.dateOfBirth")}
              />
            </div>

            <div className="flex flex-col w-full">
              <label htmlFor="gender" className="text-sm">Gender</label>
              <select
                id="gender"
                className="input w-full border rounded p-2"
                {...register("personal.gender")}
              >
                <option value="">Select</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
                <option value="prefer_not_to_say">Prefer not to say</option>
              </select>
            </div>

            <div className="flex flex-col w-full">
              <label htmlFor="maritalStatus" className="text-sm">Marital Status</label>
              <select
                id="maritalStatus"
                className="input w-full border rounded p-2"
                {...register("personal.maritalStatus")}
              >
                <option value="">Select</option>
                <option value="single">Single</option>
                <option value="married">Married</option>
                <option value="widowed">Widowed</option>
                <option value="divorced">Divorced</option>
              </select>
            </div>
          </div>

          <div className="w-full grid grid-cols-2 gap-4 pt-4 rounded">
            <div className="flex flex-col w-full">
              <label htmlFor="mobileNo" className="text-sm">Mobile No</label>
              <input
                type="tel"
                id="mobileNo"
                className="input w-full border rounded p-2"
                {...register("personal.mobileNo")}
              />
            </div>

            <div className="flex flex-col w-full">
              <label htmlFor="altMobileNo" className="text-sm">Alternate Mobile No</label>
              <input
                type="tel"
                id="altMobileNo"
                className="input w-full border rounded p-2"
                {...register("personal.altMobileNo")}
              />
            </div>
          </div>
        </div>

        {/* Communication Address */}
        <div className="pt-4 ">
          <h1 className="text-xl text-center py-2 font-semibold">Communication Address</h1>

          <div className="w-full grid grid-cols-3 gap-4 rounded">
            <div className="flex flex-col">
              <label htmlFor="roomNo" className="text-sm">Room/Flat No</label>
              <input
                type="text"
                id="roomNo"
                className="input w-full border rounded p-2"
                {...register("personal.address.roomNo")}
              />
            </div>

            <div className="flex flex-col">
              <label htmlFor="street" className="text-sm">Street</label>
              <input
                type="text"
                id="street"
                className="input w-full border rounded p-2"
                {...register("personal.address.street")}
              />
            </div>

            <div className="flex flex-col">
              <label htmlFor="city" className="text-sm">City</label>
              <input
                type="text"
                id="city"
                className="input w-full border rounded p-2"
                {...register("personal.address.city")}
              />
            </div>

            <div className="flex flex-col">
              <label htmlFor="state" className="text-sm">State</label>
              <input
                type="text"
                id="state"
                className="input w-full border rounded p-2"
                {...register("personal.address.state")}
              />
            </div>

            <div className="flex flex-col">
              <label htmlFor="zipCode" className="text-sm">ZIP Code</label>
              <input
                type="text"
                id="zipCode"
                className="input w-full border rounded p-2"
                {...register("personal.address.zipCode")}
              />
            </div>
          </div>
        </div>

        {/* Nominee Details */}
        <div className="pt-4">
          <h1 className="text-xl text-center py-2 font-semibold">Nominee Details</h1>

          <div className="w-full grid grid-cols-3 gap-4  rounded">
            <div className="flex flex-col">
              <label htmlFor="nomineeName" className="text-sm">Nominee Name</label>
              <input
                type="text"
                id="nomineeName"
                className="input w-full border rounded p-2"
                {...register("personal.nomineeDetails.name")}
              />
            </div>

            <div className="flex flex-col">
              <label htmlFor="nomineeRelation" className="text-sm">Relation</label>
              <input
                type="text"
                id="nomineeRelation"
                className="input w-full border rounded p-2"
                {...register("personal.nomineeDetails.relation")}
              />
            </div>

            <div className="flex flex-col">
              <label htmlFor="nomineeContact" className="text-sm">Contact No</label>
              <input
                type="tel"
                id="nomineeContact"
                className="input w-full border rounded p-2"
                {...register("personal.nomineeDetails.contactNo")}
              />
            </div>
          </div>
        </div>

      </form>
    </section>
  );
};



export default PersonalDetails;
