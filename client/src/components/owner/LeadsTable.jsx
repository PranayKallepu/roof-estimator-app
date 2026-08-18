import { Fragment, useEffect, useState } from "react";
import { api } from "../../services/api.js";

export default function LeadsTable() {
  const [leads, setLeads] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    api
      .getLeads()
      .then((data) => {
        setLeads(data);
        setStatus("ready");
      })
      .catch((err) => {
        setError(err.message);
        setStatus("error");
      });
  }, []);

  if (status === "loading")
    return <p className="text-slate-500">Loading leads…</p>;
  if (status === "error") return <p className="text-brick-600">{error}</p>;
  if (leads.length === 0)
    return <p className="text-slate-500">No leads captured yet.</p>;

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-slate-900 text-white text-left">
          <tr>
            <th className="p-3">Name</th>
            <th className="p-3 hidden sm:table-cell">Phone</th>
            <th className="p-3 hidden md:table-cell">Email</th>
            <th className="p-3">Submitted</th>
            <th className="p-3">Estimate range</th>
          </tr>
        </thead>
        <tbody>
          {leads.map((lead) => {
            const isOpen = expanded === lead._id;
            return (
              <Fragment key={lead._id}>
                <tr
                  onClick={() => setExpanded(isOpen ? null : lead._id)}
                  className="border-t border-slate-100 cursor-pointer hover:bg-slate-50"
                >
                  <td className="p-3 font-medium">{lead.name}</td>
                  <td className="p-3 hidden sm:table-cell">{lead.phone}</td>
                  <td className="p-3 hidden md:table-cell">{lead.email}</td>
                  <td className="p-3 text-slate-500">
                    {new Date(lead.createdAt).toLocaleDateString()}
                  </td>
                  <td className="p-3 font-semibold text-shingle-600">
                    ${lead.estimate_low.toLocaleString()} – $
                    {lead.estimate_high.toLocaleString()}
                  </td>
                </tr>
                {isOpen && (
                  <tr className="bg-slate-50 border-t border-slate-100">
                    <td colSpan={5} className="p-4">
                      <p className="text-xs uppercase tracking-wide text-slate-400 mb-2">
                        Answers (priced against config v{lead.config_version})
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-sm">
                        {Object.entries(lead.answers).map(([key, value]) => (
                          <div
                            key={key}
                            className="bg-white border border-slate-200 rounded-lg p-2"
                          >
                            <p className="text-xs text-slate-400">{key}</p>
                            <p className="font-medium">{String(value)}</p>
                          </div>
                        ))}
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
