import { useEffect } from 'react';
import { useDocumentSEO } from '../hooks/useDocumentSEO';
import HeroPropuesta from '../components/HeroPropuesta';
import Services from '../components/Services';
import Projects from '../components/Projects';
import WhyUs from '../components/WhyUs';
import ProcessSplit from '../components/ProcessSplit';
import CTAConfigurator from '../components/CTAConfigurator';

export default function PropuestaPage() {
  useDocumentSEO(
    'Grupo CAB Studio | Arquitectura, Diseño de Interiores y Muebles sobre Diseño',
    'Estudio de arquitectura, diseño de interiores y muebles sobre diseño en CDMX. Proyecto integral y fabricación propia en taller.'
  );

  // Keep preview link unindexed by search engines until approved for main route
  useEffect(() => {
    let robotsMeta = document.querySelector('meta[name="robots"]');
    const createdMeta = !robotsMeta;
    const prevContent = robotsMeta ? robotsMeta.getAttribute('content') : null;

    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.setAttribute('name', 'robots');
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.setAttribute('content', 'noindex, nofollow');

    return () => {
      if (createdMeta && robotsMeta.parentNode) {
        robotsMeta.parentNode.removeChild(robotsMeta);
      } else if (robotsMeta && prevContent !== null) {
        robotsMeta.setAttribute('content', prevContent);
      }
    };
  }, []);

  return (
    <div className="page-enter">
      <HeroPropuesta />
      <Services />
      <Projects />
      <WhyUs />
      <ProcessSplit />
      <CTAConfigurator source="Propuesta Arquitectura" />
    </div>
  );
}
