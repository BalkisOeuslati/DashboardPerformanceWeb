import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import { Bar, Pie, Line } from 'react-chartjs-2';
import { motion } from 'framer-motion';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Title, Tooltip, Legend, Filler, ChartDataLabels);

export default function Dashboard() {
  const [data, setData] = useState([]);
  const [filters, setFilters] = useState({ Pays: '', Appareil: '', Page: '' });

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const workbook = XLSX.read(evt.target.result, { type: 'binary' });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json(sheet, { defval: '' });
      setData(json);
    };
    reader.readAsBinaryString(file);
  };

  const filteredData = data.filter(
    (r) => (!filters.Pays || r.Pays === filters.Pays) && (!filters.Appareil || r.Appareil === filters.Appareil) && (!filters.Page || r.Page === filters.Page)
  );

  const totalVisites = filteredData.reduce((sum, r) => sum + Number(r.NbVisites), 0);
  const totalPages = filteredData.reduce((sum, r) => sum + Number(r.NbPagesVues), 0);

  const pages = [...new Set(filteredData.map(r => r.Page))];
  const pagesData = pages.map(p => filteredData.filter(r => r.Page === p).reduce((sum, r) => sum + Number(r.NbVisites), 0));

  const pays = [...new Set(filteredData.map(r => r.Pays))];
  const paysData = pays.map(p => filteredData.filter(r => r.Pays === p).reduce((sum, r) => sum + Number(r.NbVisites), 0));

  const appareils = [...new Set(filteredData.map(r => r.Appareil))];
  const appareilsData = appareils.map(a => filteredData.filter(r => r.Appareil === a).reduce((sum, r) => sum + Number(r.NbVisites), 0));

  const heures = [...new Set(filteredData.map(r => r.HeureVisite?.split(':')[0] || '0'))].sort((a,b) => a-b);
  const heuresData = heures.map(h => filteredData.filter(r => r.HeureVisite?.split(':')[0] === h).reduce((sum, r) => sum + Number(r.NbVisites), 0));

  const charts = [
    { title: 'Pages Populaires', type: 'bar', labels: pages, data: pagesData },
    { title: 'Répartition par Pays', type: 'pie', labels: pays, data: paysData },
    { title: 'Répartition par Appareil', type: 'pie', labels: appareils, data: appareilsData },
    { title: 'Heures de Pic', type: 'line', labels: heures, data: heuresData }
  ];

  const proColors = [
  '#6d28d9', // violet foncé
  '#8b5cf6', // violet clair
  '#c084fc', // violet pastel
  '#f472b6', // rose vif
  '#f9a8d4', // rose pastel
  '#f3e8ff', // violet très clair
  '#fde2ff', // rose très clair
  '#d946ef'  // violet moyen
];

  const datalabelsPlugin = {
    plugins: {
      datalabels: {
        color: '#1f2937',
        font: { weight: '600', size: 12 },
        formatter: (value, context) => {
          const total = context.chart.data.datasets[0].data.reduce((a,b) => a+b, 0);
          return ((value/total)*100).toFixed(1) + '%';
        }
      }
    }
  };

  return (
    <div className='dashboard-container'>
      <header>
        <h1 className='dashboard-title'>Dashboard Web Analytics</h1>

        <div className='key-metrics'>
          <motion.div className='metric-card' initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ duration: 0.5 }}>
            <h2>Total Visites</h2>
            <p>{totalVisites}</p>
          </motion.div>
          <motion.div className='metric-card' initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ duration: 0.5, delay: 0.2 }}>
            <h2>Total Pages Vues</h2>
            <p>{totalPages}</p>
          </motion.div>
        </div>

        <input type='file' accept='.xlsx,.xls' onChange={handleFile} className='file-input' />

        <div className='filters'>
          <select value={filters.Pays} onChange={e => setFilters({...filters, Pays:e.target.value})}>
            <option value=''>Tous les Pays</option>
            {[...new Set(data.map(r=>r.Pays))].map(p=><option key={p} value={p}>{p}</option>)}
          </select>
          <select value={filters.Appareil} onChange={e => setFilters({...filters, Appareil:e.target.value})}>
            <option value=''>Tous les Appareils</option>
            {[...new Set(data.map(r=>r.Appareil))].map(a=><option key={a} value={a}>{a}</option>)}
          </select>
          <select value={filters.Page} onChange={e => setFilters({...filters, Page:e.target.value})}>
            <option value=''>Toutes les Pages</option>
            {[...new Set(data.map(r=>r.Page))].map(p=><option key={p} value={p}>{p}</option>)}
          </select>
        </div>
      </header>

      <div className='charts-grid'>
        {charts.map((c,i)=>(
          <motion.div key={i} className='chart-card' initial={{opacity:0, y:30}} animate={{opacity:1, y:0}} transition={{duration:0.5, delay:i*0.2}}>
            <h3 className='chart-title'>{c.title}</h3>
            {c.type==='bar' && <Bar data={{labels:c.labels, datasets:[{label:c.title, data:c.data, backgroundColor:proColors} ]}} options={datalabelsPlugin} />}
            {c.type==='pie' && <Pie data={{labels:c.labels, datasets:[{data:c.data, backgroundColor:proColors} ]}} options={datalabelsPlugin} />}
            {c.type==='line' && <Line data={{labels:c.labels,datasets:[{label:c.title, data:c.data, fill:true, backgroundColor:'rgba(79,70,229,0.2)', borderColor:'#4f46e5', tension:0.3}]}} />}
          </motion.div>
        ))}
      </div>
    </div>
  );
}