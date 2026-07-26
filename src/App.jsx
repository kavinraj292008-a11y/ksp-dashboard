import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
         LineChart, Line, PieChart, Pie, Cell, Legend } from 'recharts';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import axios from 'axios';
import 'leaflet/dist/leaflet.css';

const API = 'https://datathon-60079360317.development.catalystserverless.in/server/datathon_function';

const RISK_COLORS = { High:'#ef4444', Medium:'#f97316', Low:'#22c55e' };
const CRIME_COLORS = ['#6366f1','#f59e0b','#ef4444','#10b981','#3b82f6','#ec4899'];

export default function App() {
  const [tab, setTab]           = useState('overview');
  const [riskData, setRiskData] = useState([]);
  const [trends, setTrends]     = useState([]);
  const [dist, setDist]         = useState({});
  const [hotspots, setHotspots] = useState([]);
  const [prediction, setPred]   = useState(null);
  const [loading, setLoading]   = useState(false);
  const [form, setForm]         = useState({
    district:'Vijayapura', month:7, year:2026,
    victim_age:28, accused_age:32, gender:'M',
    latitude:16.83, longitude:75.71
  });

  useEffect(() => {
    axios.get(`${API}/api/risk-scores`).then(r => setRiskData(r.data.data));
    axios.get(`${API}/api/crime-trends`).then(r => setTrends(r.data.data));
    axios.get(`${API}/api/crime-distribution`).then(r => setDist(r.data));
    axios.get(`${API}/api/hotspots`).then(r => setHotspots(r.data.data));
  }, []);

  const predict = async () => {
  setLoading(true);
  const params = new URLSearchParams({
    district: form.district,
    month: form.month
  });
  const res = await axios.get(`${API}/api/predict?${params}`);
  setPred(res.data);
  setLoading(false);
};

  return (
    <div style={{fontFamily:'Inter,sans-serif',background:'#0f172a',minHeight:'100vh',color:'#e2e8f0'}}>

      {/* Header */}
      <div style={{background:'linear-gradient(135deg,#1e3a5f,#1e40af)',padding:'20px 30px',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
        <div>
          <div style={{fontSize:'22px',fontWeight:'bold',color:'#fff'}}>🚔 KSP Crime Analytics Dashboard</div>
          <div style={{fontSize:'13px',color:'#93c5fd',marginTop:'4px'}}>Karnataka State Police × Datathon 2026 × Zoho Catalyst</div>
        </div>
        <span style={{background:'#6366f1',color:'#fff',padding:'6px 14px',borderRadius:'20px',fontSize:'12px',fontWeight:'bold'}}>AI Powered</span>
      </div>

      {/* Tabs */}
      <div style={{display:'flex',gap:'4px',padding:'16px 30px',background:'#1e293b',borderBottom:'1px solid #334155'}}>
        {[['overview','📊 Overview'],['map','🗺️ Hotspot Map'],['trends','📈 Trends'],['predict','🤖 AI Predict']].map(([t,label]) => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding:'8px 20px',borderRadius:'6px',border:'none',cursor:'pointer',fontSize:'14px',
            background: tab===t ? '#6366f1' : 'transparent',
            color: tab===t ? '#fff' : '#94a3b8',
            fontWeight: tab===t ? 'bold' : 'normal'
          }}>{label}</button>
        ))}
      </div>

      <div style={{padding:'24px 30px'}}>

        {/* OVERVIEW */}
        {tab==='overview' && (
          <div>
            {/* KPI Cards */}
            <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'16px',marginBottom:'24px'}}>
              {[
                {label:'Total FIRs',value:'1,000',icon:'📋'},
                {label:'High Risk Districts',value:riskData.filter(d=>d.RiskLevel==='High').length,icon:'🔴'},
                {label:'Crime Types',value:'6',icon:'🗂️'},
                {label:'Districts Covered',value:'10',icon:'📍'},
              ].map((k,i) => (
                <div key={i} style={{background:'#1e293b',borderRadius:'12px',padding:'20px',textAlign:'center',border:'1px solid #334155'}}>
                  <div style={{fontSize:'28px',marginBottom:'8px'}}>{k.icon}</div>
                  <div style={{fontSize:'28px',fontWeight:'bold',color:'#6366f1'}}>{k.value}</div>
                  <div style={{fontSize:'13px',color:'#94a3b8',marginTop:'4px'}}>{k.label}</div>
                </div>
              ))}
            </div>

            {/* Risk Table */}
            <div style={{background:'#1e293b',borderRadius:'12px',padding:'20px',marginBottom:'20px',border:'1px solid #334155'}}>
              <div style={{fontSize:'16px',fontWeight:'bold',marginBottom:'16px'}}>📍 District Risk Levels</div>
              <table style={{width:'100%',borderCollapse:'collapse'}}>
                <thead>
                  <tr style={{background:'#0f172a'}}>
                    {['District','Total Crimes','Heinous','Risk Score','Level'].map(h => (
                      <th key={h} style={{padding:'10px 14px',textAlign:'left',fontSize:'12px',color:'#94a3b8',textTransform:'uppercase'}}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[...riskData].sort((a,b)=>b.RiskScore-a.RiskScore).map((d,i) => (
                    <tr key={i} style={{background:i%2===0?'#1e293b':'#263248'}}>
                      <td style={{padding:'10px 14px',fontSize:'14px'}}>{d.District}</td>
                      <td style={{padding:'10px 14px',fontSize:'14px',textAlign:'center'}}>{d.TotalCrimes}</td>
                      <td style={{padding:'10px 14px',fontSize:'14px',textAlign:'center'}}>{d.HeinousCount}</td>
                      <td style={{padding:'10px 14px',fontSize:'14px',textAlign:'center'}}>{d.RiskScore}</td>
                      <td style={{padding:'10px 14px',textAlign:'center'}}>
                        <span style={{background:RISK_COLORS[d.RiskLevel],color:'#fff',padding:'3px 10px',borderRadius:'12px',fontSize:'12px',fontWeight:'bold'}}>{d.RiskLevel}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pie Chart */}
            <div style={{background:'#1e293b',borderRadius:'12px',padding:'20px',border:'1px solid #334155'}}>
              <div style={{fontSize:'16px',fontWeight:'bold',marginBottom:'16px'}}>🥧 Crime Type Distribution</div>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={dist.by_type||[]} dataKey="Count" nameKey="CrimeHead" cx="50%" cy="50%" outerRadius={100} label>
                    {(dist.by_type||[]).map((_,i) => <Cell key={i} fill={CRIME_COLORS[i%CRIME_COLORS.length]}/>)}
                  </Pie>
                  <Tooltip/><Legend/>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* MAP */}
        {tab==='map' && (
          <div style={{background:'#1e293b',borderRadius:'12px',padding:'20px',border:'1px solid #334155'}}>
            <div style={{fontSize:'16px',fontWeight:'bold',marginBottom:'12px'}}>🗺️ Crime Hotspot Map — Karnataka</div>
            <div style={{display:'flex',gap:'16px',marginBottom:'12px'}}>
              {Object.entries(RISK_COLORS).map(([k,v]) => (
                <span key={k} style={{display:'flex',alignItems:'center',gap:'6px',fontSize:'13px'}}>
                  <span style={{width:'10px',height:'10px',borderRadius:'50%',background:v,display:'inline-block'}}/>
                  {k} Risk
                </span>
              ))}
            </div>
            <MapContainer center={[14.5,75.7]} zoom={7} style={{height:'500px',borderRadius:'8px'}}>
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
              {hotspots.map((h,i) => {
                const risk = riskData.find(r=>r.District===h.District);
                const color = risk ? RISK_COLORS[risk.RiskLevel] : '#6366f1';
                return (
                  <CircleMarker key={i} center={[h.latitude,h.longitude]} radius={5} color={color} fillColor={color} fillOpacity={0.7}>
                    <Popup><b>{h.CrimeHead}</b><br/>District: {h.District}<br/>Gravity: {h.GravityOffence}</Popup>
                  </CircleMarker>
                );
              })}
            </MapContainer>
          </div>
        )}

        {/* TRENDS */}
        {tab==='trends' && (
          <div>
            <div style={{background:'#1e293b',borderRadius:'12px',padding:'20px',marginBottom:'20px',border:'1px solid #334155'}}>
              <div style={{fontSize:'16px',fontWeight:'bold',marginBottom:'16px'}}>📈 Monthly Crime Trend</div>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={trends}>
                  <XAxis dataKey="Label" tick={{fontSize:11,fill:'#94a3b8'}}/>
                  <YAxis tick={{fill:'#94a3b8'}}/>
                  <Tooltip contentStyle={{background:'#1e293b',border:'1px solid #334155',color:'#e2e8f0'}}/>
                  <Line type="monotone" dataKey="TotalCases" stroke="#6366f1" strokeWidth={2} dot={false}/>
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div style={{background:'#1e293b',borderRadius:'12px',padding:'20px',border:'1px solid #334155'}}>
              <div style={{fontSize:'16px',fontWeight:'bold',marginBottom:'16px'}}>📊 Crimes by District</div>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={riskData}>
                  <XAxis dataKey="District" tick={{fontSize:10,fill:'#94a3b8'}}/>
                  <YAxis tick={{fill:'#94a3b8'}}/>
                  <Tooltip contentStyle={{background:'#1e293b',border:'1px solid #334155',color:'#e2e8f0'}}/>
                  <Bar dataKey="TotalCrimes" fill="#6366f1" radius={[4,4,0,0]} name="Total Crimes"/>
                  <Bar dataKey="HeinousCount" fill="#ef4444" radius={[4,4,0,0]} name="Heinous"/>
                  <Legend/>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* PREDICT */}
        {tab==='predict' && (
          <div style={{background:'#1e293b',borderRadius:'12px',padding:'20px',border:'1px solid #334155'}}>
            <div style={{fontSize:'16px',fontWeight:'bold',marginBottom:'16px'}}>🤖 AI Crime Prediction Engine</div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:'16px'}}>
              {[
                ['District','district','text'],
                ['Month (1-12)','month','number'],
                ['Year','year','number'],
                ['Victim Age','victim_age','number'],
                ['Accused Age','accused_age','number'],
                ['Latitude','latitude','number'],
                ['Longitude','longitude','number'],
              ].map(([label,key,type]) => (
                <div key={key} style={{display:'flex',flexDirection:'column',gap:'6px'}}>
                  <label style={{fontSize:'13px',color:'#94a3b8'}}>{label}</label>
                  <input type={type} value={form[key]}
                    onChange={e=>setForm({...form,[key]:type==='number'?parseFloat(e.target.value):e.target.value})}
                    style={{padding:'10px',borderRadius:'8px',border:'1px solid #334155',background:'#0f172a',color:'#e2e8f0',fontSize:'14px'}}/>
                </div>
              ))}
              <div style={{display:'flex',flexDirection:'column',gap:'6px'}}>
                <label style={{fontSize:'13px',color:'#94a3b8'}}>Gender</label>
                <select value={form.gender} onChange={e=>setForm({...form,gender:e.target.value})}
                  style={{padding:'10px',borderRadius:'8px',border:'1px solid #334155',background:'#0f172a',color:'#e2e8f0',fontSize:'14px'}}>
                  <option value="M">Male</option>
                  <option value="F">Female</option>
                </select>
              </div>
              <button onClick={predict} disabled={loading}
                style={{gridColumn:'span 2',padding:'14px',background:'#6366f1',color:'#fff',border:'none',borderRadius:'8px',fontSize:'16px',fontWeight:'bold',cursor:'pointer',marginTop:'8px'}}>
                {loading ? '🔄 Predicting...' : '🔮 Predict Crime Risk'}
              </button>
            </div>

            {prediction && (
              <div style={{marginTop:'24px',padding:'20px',background:'#0f172a',borderRadius:'12px',border:'1px solid #334155'}}>
                <div style={{fontSize:'18px',fontWeight:'bold',marginBottom:'16px',color:'#6366f1'}}>🎯 Prediction Result</div>
                <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:'16px',marginBottom:'20px'}}>
                  <div style={{background:'#1e293b',padding:'16px',borderRadius:'8px',textAlign:'center'}}>
                    <div style={{fontSize:'12px',color:'#94a3b8',marginBottom:'8px'}}>Predicted Crime</div>
                    <div style={{fontSize:'20px',fontWeight:'bold'}}>{prediction.predicted_crime}</div>
                  </div>
                  <div style={{background:'#1e293b',padding:'16px',borderRadius:'8px',textAlign:'center'}}>
                    <div style={{fontSize:'12px',color:'#94a3b8',marginBottom:'8px'}}>Risk Level</div>
                    <div style={{fontSize:'20px',fontWeight:'bold',color:RISK_COLORS[prediction.risk_level]}}>{prediction.risk_level}</div>
                  </div>
                </div>
                <div style={{fontSize:'14px',fontWeight:'bold',marginBottom:'12px'}}>Top 3 Predictions</div>
                {prediction.top_3_predictions.map((p,i) => (
                  <div key={i} style={{display:'flex',alignItems:'center',gap:'12px',marginBottom:'12px'}}>
                    <div style={{width:'200px',fontSize:'13px'}}>{p.crime}</div>
                    <div style={{flex:1,background:'#334155',borderRadius:'4px',height:'10px'}}>
                      <div style={{width:`${p.probability}%`,height:'10px',borderRadius:'4px',background:CRIME_COLORS[i],transition:'width 0.5s'}}/>
                    </div>
                    <div style={{width:'45px',fontSize:'13px',color:'#94a3b8',textAlign:'right'}}>{p.probability}%</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}