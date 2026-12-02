import React, { useState } from 'react';
import { timeSlots } from '../data/mockData';
import './BookingFlow.css';

const steps = [
  { number: 1, label: 'Select Room' },
  { number: 2, label: 'Date & Time' },
  { number: 3, label: 'Facilities' },
  { number: 4, label: 'Confirm' }
];

export default function BookingFlow() {
  const [currentStep, setCurrentStep] = useState(2);
  const [selectedSlot, setSelectedSlot] = useState(null);

  const circleClass = (number) => {
    if (number < currentStep) return 'step-circle completed';
    if (number === currentStep) return 'step-circle active';
    return 'step-circle upcoming';
  };

  const connectorClass = (number) =>
    number < currentStep ? 'step-connector completed' : 'step-connector';

  return (
    <div className="booking-flow-page">
      <div className="booking-wizard card-lg">
        <div className="stepper">
          {steps.map((step, index) => (
            <React.Fragment key={step.number}>
              <div className="step-item">
                <div className={circleClass(step.number)}>
                  {step.number < currentStep ? '✓' : step.number}
                </div>
                <div className={step.number === currentStep ? 'step-label active' : 'step-label'}>
                  {step.label}
                </div>
              </div>
              {index < steps.length - 1 && (
                <div className={connectorClass(step.number)}></div>
              )}
            </React.Fragment>
          ))}
        </div>

        <div className="step-content">
          <h2 className="text-h2 mb-24">Select Date &amp; Time</h2>

          <div className="datetime-selector">
            <div className="date-picker-section">
              <h3 className="text-body-strong mb-16">Date</h3>
              <div className="calendar-header text-body-strong mb-16">December 2026</div>
              <div className="selected-date">Monday, December 2, 2026</div>
            </div>

            <div className="time-slots-section">
              <h3 className="text-body-strong mb-16">Available Time Slots</h3>
              <div className="time-slots">
                {timeSlots.map((slot) => {
                  const booked = slot.status === 'booked';
                  const isSelected = selectedSlot === slot.time;
                  return (
                    <button
                      type="button"
                      key={slot.time}
                      disabled={booked}
                      onClick={() => setSelectedSlot(slot.time)}
                      className={
                        'time-slot' +
                        (booked ? ' booked' : '') +
                        (isSelected ? ' selected' : '')
                      }
                    >
                      <span className="slot-time">{slot.time}</span>
                      {booked ? (
                        <span className="badge badge-danger">Booked by {slot.bookedBy}</span>
                      ) : (
                        <span className="badge badge-success">Available</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="room-summary bg-gray mt-24">
            <div className="text-body-strong">Selected: Meeting Room A</div>
            <div className="text-small text-gray">Conference Room • Capacity: 10 people</div>
          </div>
        </div>

        <div className="wizard-navigation">
          <button
            className="btn btn-ghost"
            onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
          >
            Back
          </button>
          <button
            className="btn btn-primary"
            onClick={() => setCurrentStep(Math.min(4, currentStep + 1))}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
