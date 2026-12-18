import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, logout } from "./api";

export default function GuestDetailsConnected() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: "mr", firstName: "", lastName: "", country: "in", phoneCode: "+91", phoneNumber: "", idType: "Aadhar Card" });
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { api("/api/v1/profile/details").then(r => setForm(f => ({ ...f, ...r.data }))).catch(e => setError(e.message)); }, []);
  const change = e => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = async e => { e.preventDefault(); try { const body = new FormData(); Object.entries(form).forEach(([k, v]) => body.append(k, v)); body.append("idDocument", file); await api("/api/v1/bookings/initiate-guest-details", { method: "POST", body }); navigate("/guest/plan-your-stay"); } catch (err) { setError(err.message); } };
  return <main style={styles.page}><header><b>Vishwas Resort</b> <button onClick={() => logout().then(() => navigate("/guest/login"))}>Logout</button></header><h1>Guest Details</h1>{error && <p style={styles.error}>{error}</p>}<form onSubmit={submit} style={styles.form}><select name="title" value={form.title} onChange={change}><option value="mr">Mr.</option><option value="mrs">Mrs.</option><option value="ms">Ms.</option></select><input name="firstName" value={form.firstName} onChange={change} placeholder="First name" required/><input name="lastName" value={form.lastName} onChange={change} placeholder="Last name" required/><select name="country" value={form.country} onChange={change}><option value="in">India</option><option value="us">United States</option></select><input name="phoneCode" value={form.phoneCode} onChange={change} required/><input name="phoneNumber" value={form.phoneNumber} onChange={change} placeholder="Phone number" required/><select name="idType" value={form.idType} onChange={change}><option>Aadhar Card</option><option>Passport</option><option>PAN Card</option><option>Driver's License</option></select><input type="file" accept="image/*,.pdf" onChange={e => setFile(e.target.files[0])} required/><button type="submit">Save & Continue</button></form></main>;
}
const styles = { page: { minHeight: "100vh", padding: "40px", background: "#102218", color: "white", fontFamily: "system-ui" }, form: { maxWidth: "460px", display: "grid", gap: "12px" }, error: { color: "#ffb4b4" } };
