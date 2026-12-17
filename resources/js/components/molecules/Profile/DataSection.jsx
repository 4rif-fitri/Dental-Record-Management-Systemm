
import InfoRow from "@/components/atom/InfoRow.jsx";
import React from "react";
import PageTitle from "@/components/atom/PageTitle.jsx";

const DataSection = ({ userProfile, setShowPopup }) => {
    return (
        <section className="bg-white p-3 text-black shadow-[2px_2px_0px_#000] sm:p-5">

            <div className="mb-5 flex items-center justify-between border-b border-black pb-4">
                <PageTitle title="My Profile" />

                <button
                    type="button"
                    className="border border-black bg-[#c5f36a] px-4 py-2 text-sm font-bold text-black shadow-[2px_2px_0px_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
                    onClick={() => setShowPopup(true)}
                >
                    Edit Profile
                </button>
            </div>

            <div className="grid w-full grid-cols-1 gap-x-6 sm:grid-cols-2">

                <div>
                    <InfoRow
                        label="Full Name"
                        value={userProfile?.name}
                    />

                    <InfoRow
                        label="Ic/Passport"
                        value={userProfile?.ic_passport}
                    />

                    <InfoRow
                        label="Gender"
                        value={userProfile?.gender}
                    />

                    <InfoRow
                        label="Phone Number"
                        value={userProfile?.phone_number}
                    />

                    <InfoRow
                        label="Role"
                        value={userProfile?.role}
                    />
                </div>

                <div>
                    <InfoRow
                        label="Student/Staff ID"
                        value={userProfile?.student_staff_id}
                    />

                    <InfoRow
                        label="Email Address"
                        value={userProfile?.email}
                    />
                </div>

            </div>

        </section>
    );
};

export default DataSection;
