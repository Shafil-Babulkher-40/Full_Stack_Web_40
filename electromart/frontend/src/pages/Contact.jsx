import { useState } from 'react';
import { sendContact, getErrorMessage } from '../services/api.js';
import { emailRegex, phoneRegex } from '../utils/helpers.js';

const emptyForm = { name: '', email: '', phone: '', subject: '', message: '' };

export default function Contact() {
  const [form, setForm] = useState(emptyForm);          // useState for form values
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState('');
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // onChange: update one field at a time
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
    setSuccess('');
  };

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = 'Please enter your full name';
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!emailRegex.test(form.email)) e.email = 'Enter a valid email like name@example.com';
    if (!form.phone.trim()) e.phone = 'Phone number is required';
    else if (!phoneRegex.test(form.phone)) e.phone = 'Enter a valid 10-digit mobile number';
    if (form.subject.trim().length < 3) e.subject = 'Please enter a subject';
    if (form.message.trim().length < 10) e.message = 'Message must be at least 10 characters';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setSuccess('');
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      const res = await sendContact(form);
      setSuccess(res.message);
      setForm(emptyForm);
    } catch (err) {
      setServerError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const field = (name, label, type = 'text') => (
    <div className="form-group">
      <label htmlFor={name}>{label}</label>
      <input id={name} name={name} type={type} value={form[name]} onChange={handleChange} className={errors[name] ? 'invalid' : ''} />
      {errors[name] && <span className="field-error">{errors[name]}</span>}
    </div>
  );

  return (
    <div className="container page">
      <h1>Contact us</h1>
      <div className="two-col contact-layout">
        <form onSubmit={handleSubmit} noValidate className="form-box">
          {field('name', 'Full name')}
          <div className="form-row">
            {field('email', 'Email', 'email')}
            {field('phone', 'Phone number', 'tel')}
          </div>
          {field('subject', 'Subject')}
          <div className="form-group">
            <label htmlFor="message">Message</label>
            <textarea id="message" name="message" rows="5" value={form.message} onChange={handleChange} className={errors.message ? 'invalid' : ''} />
            {errors.message && <span className="field-error">{errors.message}</span>}
          </div>
          {success && <p className="alert alert-success">{success}</p>}
          {serverError && <p className="alert alert-error">{serverError}</p>}
          <button className="btn btn-primary btn-lg" type="submit" disabled={submitting}>
            {submitting ? 'Sending...' : 'Send message'}
          </button>
        </form>

        <div className="info-box">
          <h2>Visit or call us</h2>
          <p><strong>Email</strong><br />support@electromart.example</p>
          <p><strong>Phone</strong><br />+91 98765 43210</p>
          <p><strong>Address</strong><br />12, Industrial Estate, Vapi, Gujarat 396195</p>
          <p><strong>Hours</strong><br />Mon to Sat, 9:00 AM to 7:00 PM</p>
          <p className="muted small">Contact details are placeholders for this demo.</p>
        </div>
      </div>
    </div>
  );
}
