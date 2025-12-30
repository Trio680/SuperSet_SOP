/* import { useEffect } from "react";

export default function GrafanaEmbed() {
  useEffect(() => {
    const blockKeys = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
    };
    window.addEventListener("keydown", blockKeys, true);
    return () => window.removeEventListener("keydown", blockKeys, true);
  }, []);

  return (
    <div style={{ width: "100%", height: "100vh", position: "relative" }}>
<iframe
  src="http://192.168.9.116:3000/d/adnccpb/grafana-test?orgId=1&from=now-6h&to=now&timezone=browser&kiosk"
  style={{
    width: "100%",
    height: "100%",
    border: "0",
    position: "absolute",
    top: 0,
    left: 0,
  }}
/>
    </div>
  );
} */

/* function GrafanaEmbed({ grafanaUid }) {
  console.log("➡️ UID:", grafanaUid);

  if (!grafanaUid) {
    return <div>No dashboard UID found</div>;
  }

  const iframeUrl = `http://192.168.9.116:3000/d/${grafanaUid}?kiosk&theme=light`;

  console.log("➡️ iframe URL:", iframeUrl);

  return (
    <iframe
      src={iframeUrl}
      width="100%"
      height="800"
      frameBorder="0"
      allowFullScreen
      title="Grafana Dashboard"
    />
  );
}

export default GrafanaEmbed;
 */

import { useEffect, useState } from 'react';
import { Spin } from 'antd';

function GrafanaEmbed({ grafanaUid }) {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => setLoading(false), 1200);
    return () => clearTimeout(timer);
  }, [grafanaUid]);

  return (
    <div style={{ position: 'relative', height: '800px' }}>
      {loading && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            background: '#fafafa',
            zIndex: 10
          }}
        >
          <Spin size="large" />
        </div>
      )}

      <iframe
        src={`http://192.168.9.116:3000/d/${grafanaUid}?kiosk&theme=light`}
        style={{ width: '100%', height: '100%', border: 'none' }}
        title="Grafana Dashboard"
      />
    </div>
  );
}

export default GrafanaEmbed;
