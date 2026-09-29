import { LegalPage } from "@/components/layout/legal-page";

export default function PrivacyPage() {
  return (
    <LegalPage title="Política de privacidad">
      <p>
        EncuentroX trata datos mínimos para autenticación, publicación de perfiles, moderación, reviews, reportes y métricas básicas de uso. La información pública visible se limita a la necesaria para el funcionamiento del directorio.
      </p>
      <p>
        No se publican direcciones exactas. La ubicación mostrada al público es aproximada por ciudad y barrio. Los datos de contacto solo se muestran cuando el perfil aprobado los incluye de forma expresa.
      </p>
      <p>
        La plataforma puede almacenar datos técnicos básicos como IP hasheada, agente de usuario, eventos de visualización y clicks de contacto para seguridad, prevención de abuso y métricas internas.
      </p>
      <p>
        Los reportes, reviews y respuestas quedan sujetos a moderación. El contenido retirado o rechazado puede conservarse temporalmente para auditoría interna, seguridad y trazabilidad editorial.
      </p>
      <p>
        Las variables sensibles, claves de autenticación y claves de storage deben mantenerse fuera del cliente y nunca compartirse públicamente. El entorno de desarrollo usa credenciales demo que no deben reutilizarse en producción.
      </p>
      <p>
        Este texto es un placeholder serio para desarrollo y demo. Antes de producción debe completarse con base jurídica, política de cookies, ejercicio de derechos y periodos de conservación.
      </p>
    </LegalPage>
  );
}
