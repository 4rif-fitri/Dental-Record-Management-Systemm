import React, {useEffect, useRef, useState} from 'react'
import {usePage} from "@inertiajs/react";

const PatientDetails = ({patientDetails, isSigned}) => {
    const { auth } = usePage().props;

    const canvasRef = useRef(null);

    const consentAlreadySigned = isSigned ?? Boolean(patientDetails?.consent_sign_url);

    useEffect(() => {

        const canvas = canvasRef.current;

        if (!canvas) return;

        const ctx = canvas.getContext('2d');

        const rect = canvas.getBoundingClientRect();
        const ratio = window.devicePixelRatio || 1;

        canvas.width = rect.width * ratio;
        canvas.height = rect.height * ratio;

        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#000000';

        const signature = patientDetails?.consent_sign_url;

        if (signature) {

            const img = new Image();

            img.onload = () => {

                ctx.clearRect(0, 0, rect.width, rect.height);

                ctx.drawImage(
                    img,
                    0,
                    0,
                    rect.width,
                    rect.height
                );


            };

            img.onerror = () => {
                console.error("Unable to load patient signature");
            };

            img.src = signature;

        } else {

            ctx.clearRect(0, 0, rect.width, rect.height);

        }

    }, [patientDetails?.consent_sign_url]);

    return (
        <div className="mb-2 p-4 flex flex-col flex-wrap gap-2">
            <h1 className="font-semibold tracking-tight text-gray-900 sm:text-3xl">
                Patient Details
            </h1>

            <div className="overflow-x-auto rounded-box border border-base-content/5 bg-white text-black">
                <table className="table">
                    <tbody>
                        <tr><td>Name</td><td className="font-semibold">{patientDetails.name}</td></tr>
                        <tr><td>Phone Number</td><td className="font-semibold">{patientDetails.phone_number}</td></tr>
                        <tr><td>Email</td><td className="font-semibold">{patientDetails.email}</td></tr>
                        <tr><td>Gender</td><td className="font-semibold">{patientDetails.gender}</td></tr>
                        <tr><td>Ic Passport</td><td className="font-semibold">{patientDetails.ic_passport}</td></tr>
                        <tr><td>student staff id</td><td className="font-semibold">{patientDetails.student_staff_id}</td></tr>
                        <tr>
                            <td>
                                <p>Patient Signature</p>
                                {consentAlreadySigned && (
                                    <span className="text-xs font-semibold text-green-700 bg-green-100 px-3 py-1 rounded-full">Already Signed</span>
                                )}
                            </td>
                            <td className="font-semibold">

                                <div className={`border-2 border-dashed rounded-lg overflow-hidden
                                    ${consentAlreadySigned ? 'border-green-300' : 'border-gray-300'}`}>
                                    <canvas ref={canvasRef} className={`h-52 bg-white ${consentAlreadySigned ? 'cursor-default' : 'cursor-crosshair touch-none'}`} style={{touchAction: 'none'}}/>
                                </div>

                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default PatientDetails
