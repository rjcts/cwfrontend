
import React, { useMemo, useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { useNavigate } from "react-router-dom";

/**
 * PolicyDetails: 
 * - "Add Policy" opens modal
 * - Modal lists sample policies with search/filter
 * - Selected policies get saved to RHF array field "policy"
 * - Page renders currently selected policies with remove buttons
 */
const PolicyDetails = () => {
  const navigate = useNavigate();
  const {
    control,
    getValues,
    setValue,
    formState: { errors },
  } = useFormContext();

  // Reactive subscription to the 'policy' array in RHF
  const selectedPolicies = useWatch({ control, name: "policy" }) || [];

  const [showModal, setShowModal] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);

  // Sample data (replace with API later)
  const policies = useMemo(
    () => [
      {
        id: "POL-001",
        policyNumber: "HLT-2024-0001",
        policyType: "Health",
        coverageAmount: "₹10,00,000",
        waitingPeriod: "30 days",
        premium: "₹1,200/month",
        startDate: "2025-01-01",
        endDate: "2026-01-01",
        summary:
          "Comprehensive health coverage including hospitalization, day-care, and OPD benefits.",
      },
      {
        id: "POL-002",
        policyNumber: "LIF-2023-0456",
        policyType: "Life",
        coverageAmount: "₹50,00,000",
        waitingPeriod: "15 days",
        premium: "₹2,000/month",
        startDate: "2025-03-15",
        endDate: "2035-03-15",
        summary:
          "Term life insurance with accidental death rider and tax benefits.",
      },
      {
        id: "POL-003",
        policyNumber: "MTR-2025-3107",
        policyType: "Motor",
        coverageAmount: "₹5,00,000",
        waitingPeriod: "7 days",
        premium: "₹800/month",
        startDate: "2025-02-10",
        endDate: "2026-02-10",
        summary:
          "Comprehensive motor coverage with third-party liability and roadside assistance.",
      },
    ],
    []
  );

  // Filter by query
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return policies;
    return policies.filter((p) =>
      [
        p.policyNumber,
        p.policyType,
        p.coverageAmount,
        p.premium,
        p.summary,
      ]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(q))
    );
  }, [query, policies]);

  // Toggle selection in modal
  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  // Add selected from modal to RHF form array
  const addSelectedToForm = () => {
    const current = getValues("policy") || [];
    const toAdd = policies
      .filter((p) => selectedIds.includes(p.id))
      // avoid duplicates by id
      .filter((p) => !current.some((c) => c.id === p.id));

    const merged = [...current, ...toAdd];
    setValue("policy", merged, { shouldDirty: true, shouldValidate: true });

    setSelectedIds([]);
    setShowModal(false);
  };

  // Add single policy immediately (from card link)
  const addSinglePolicy = (policy) => {
    const current = getValues("policy") || [];
    if (current.some((c) => c.id === policy.id)) return; // already added
    setValue("policy", [...current, policy], { shouldDirty: true, shouldValidate: true });
  };

  // Remove policy by id
  const removePolicy = (id) => {
    const current = getValues("policy") || [];
    const next = current.filter((p) => p.id !== id);
    setValue("policy", next, { shouldDirty: true, shouldValidate: true });
  };

  // Navigate to overview
  const goToOverview = (policyId) => {
    navigate(`/policy/${policyId}`);
  };

  return (
    <div className="container py-3">
      <div className="text-center mb-3">
        <button className="btn btn-success" onClick={() => setShowModal(true)}>
          Add Policy
        </button>
      </div>

      {/* Selected policies rendered on page */}
      <div className="mb-4">
        <h5 className="mb-2">Selected Policies</h5>

        {selectedPolicies.length === 0 ? (
          <div className="alert alert-secondary">
            No policies selected yet. Click <strong>Add Policy</strong> to choose.
          </div>
        ) : (
          <div className="row g-3">
            {selectedPolicies.map((p) => (
              <div className="col-12 col-md-6" key={p.id}>
                <div className="card h-100">
                  <div className="card-body d-flex flex-column">
                    <h6 className="card-title mb-1">
                      {p.policyType} &middot; {p.policyNumber}
                    </h6>
                    <p className="text-muted small mb-2">{p.summary}</p>
                    <ul className="list-unstyled small mb-3">
                      <li><strong>Coverage:</strong> {p.coverageAmount}</li>
                      <li><strong>Waiting:</strong> {p.waitingPeriod}</li>
                      <li><strong>Premium:</strong> {p.premium}</li>
                      <li><strong>Start:</strong> {p.startDate}</li>
                      <li><strong>End:</strong> {p.endDate}</li>
                    </ul>

                    <div className="mt-auto d-flex gap-2">
                      <button
                        type="button"
                        className="btn btn-outline-primary btn-sm flex-fill"
                        onClick={() => goToOverview(p.id)}
                      >
                        View Overview
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm flex-fill"
                        onClick={() => removePolicy(p.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div
          className="modal fade show"
          style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)" }}
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Add Policies</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowModal(false)}
                />
              </div>

              <div className="modal-body">
                {/* Search */}
                <div className="mb-3">
                  <div className="input-group">
                    <span className="input-group-text">🔎</span>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Search policy number, type, or keywords..."
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                    {query && (
                      <button
                        className="btn btn-outline-secondary"
                        type="button"
                        onClick={() => setQuery("")}
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>

                {/* Cards */}
                <div className="row g-3">
                  {filtered.length === 0 ? (
                    <div className="col-12">
                      <div className="alert alert-info mb-0">
                        No policies match “{query}”.
                      </div>
                    </div>
                  ) : (
                    filtered.map((p) => {
                      const isSelected = selectedIds.includes(p.id);
                      const alreadyAdded = selectedPolicies.some((sp) => sp.id === p.id);

                      return (
                        <div className="col-12 col-md-4" key={p.id}>
                          <div className="card h-100">
                            <div className="card-body d-flex flex-column">
                              <h6 className="card-title mb-1">
                                {p.policyType} &middot; {p.policyNumber}
                              </h6>
                              <p className="text-muted mb-2 small">{p.summary}</p>
                              <ul className="list-unstyled mb-3 small">
                                <li><strong>Coverage:</strong> {p.coverageAmount}</li>
                                <li><strong>Waiting:</strong> {p.waitingPeriod}</li>
                                <li><strong>Premium:</strong> {p.premium}</li>
                                <li><strong>Start:</strong> {p.startDate}</li>
                                <li><strong>End:</strong> {p.endDate}</li>
                              </ul>

                              <div className="mt-auto d-flex gap-2">
                                <button
                                  type="button"
                                  className="btn btn-outline-primary btn-sm flex-fill"
                                  onClick={() => navigate(`/policy/${p.id}`)}
                                >
                                  View Overview
                                </button>

                                <button
                                  type="button"
                                  className={`btn btn-sm flex-fill ${
                                    isSelected ? "btn-secondary" : "btn-outline-secondary"
                                  }`}
                                  onClick={() => toggleSelect(p.id)}
                                  disabled={alreadyAdded}
                                  title={alreadyAdded ? "Already added" : (isSelected ? "Selected" : "Select")}
                                >
                                  {alreadyAdded ? "Added" : isSelected ? "Selected" : "Select"}
                                </button>
                              </div>

                              {/* Quick add single */}
                              {!alreadyAdded && (
                                <button
                                  type="button"
                                  className="btn btn-link btn-sm mt-2"
                                  onClick={() => addSinglePolicy(p)}
                                >
                                  + Add this policy now
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Close
                </button>
                <button
                  type="button"
                  className="btn btn-success"
                  disabled={selectedIds.length === 0}
                  onClick={addSelectedToForm}
                >
                  Add Selected ({selectedIds.length})
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PolicyDetails;
