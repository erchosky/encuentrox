"use client";

import { useEffect } from "react";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";

type ProfileContactActionsProps = {
  profileId: string;
  whatsapp: string | null;
  phone: string | null;
  email: string | null;
  mobile?: boolean;
  trackView?: boolean;
};

async function sendEngagement(profileId: string, event: "VIEW" | "WHATSAPP" | "PHONE" | "EMAIL") {
  await fetch(`/api/profiles/${profileId}/engagement`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ event }),
  }).catch(() => null);
}

export function ProfileContactActions({
  profileId,
  whatsapp,
  phone,
  email,
  mobile = false,
  trackView = false,
}: ProfileContactActionsProps) {
  const whatsappNumber = whatsapp?.replace(/[^\d]/g, "") ?? "";
  const hasWhatsapp = whatsappNumber.length > 0;
  const hasPhone = Boolean(phone);
  const hasEmail = Boolean(email);

  return (
    <>
      {trackView ? <ProfileViewTracker profileId={profileId} /> : null}
      <div className={mobile ? "grid grid-cols-3 gap-2" : "grid grid-cols-1 gap-3 sm:grid-cols-3"}>
        {hasWhatsapp ? (
          <Button
            type="button"
            onClick={async () => {
              await sendEngagement(profileId, "WHATSAPP");
              window.location.assign(`https://wa.me/${whatsappNumber}`);
            }}
          >
            <MessageCircle className="mr-2 h-5 w-5" />
            {mobile ? "WhatsApp" : "Abrir WhatsApp"}
          </Button>
        ) : (
          <Button type="button" disabled>
            <MessageCircle className="mr-2 h-5 w-5" />
            {mobile ? "WhatsApp" : "WhatsApp"}
          </Button>
        )}

        {hasPhone ? (
          <Button
            type="button"
            variant="outline"
            onClick={async () => {
              await sendEngagement(profileId, "PHONE");
              window.location.assign(`tel:${phone}`);
            }}
          >
            <Phone className="mr-2 h-5 w-5" />
            {mobile ? "Llamar" : "Llamar"}
          </Button>
        ) : (
          <Button type="button" variant="outline" disabled>
            <Phone className="mr-2 h-5 w-5" />
            {mobile ? "Teléfono" : "Sin teléfono"}
          </Button>
        )}

        {hasEmail ? (
          <Button
            type="button"
            variant="outline"
            onClick={async () => {
              await sendEngagement(profileId, "EMAIL");
              window.location.assign(`mailto:${email}`);
            }}
          >
            <Mail className="mr-2 h-5 w-5" />
            {mobile ? "Email" : "Email"}
          </Button>
        ) : (
          <Button type="button" variant="outline" disabled>
            <Mail className="mr-2 h-5 w-5" />
            {mobile ? "Email" : "Sin email"}
          </Button>
        )}
      </div>
    </>
  );
}

function ProfileViewTracker({ profileId }: { profileId: string }) {
  useEffect(() => {
    void sendEngagement(profileId, "VIEW");
  }, [profileId]);

  return null;
}
