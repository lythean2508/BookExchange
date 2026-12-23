package com.uit.bookexchange.config;

import java.io.IOException;
import java.io.InputStream;
import java.net.Socket;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.GeneralSecurityException;
import java.security.KeyStore;
import java.security.Provider;
import java.security.cert.Certificate;
import java.security.cert.CertificateFactory;
import java.util.Collection;
import java.util.Properties;
import javax.net.ssl.SSLContext;
import javax.net.ssl.SSLParameters;
import javax.net.ssl.SSLSocket;
import javax.net.ssl.TrustManagerFactory;
import org.conscrypt.Conscrypt;
import org.postgresql.ssl.WrappedFactory;

/** Uses Conscrypt for Render's PostgreSQL sockets without registering a JVM-wide provider. */
public final class RenderPostgresTlsFactory extends WrappedFactory {

    public RenderPostgresTlsFactory(Properties properties) throws GeneralSecurityException, IOException {
        if (!"verify-full".equals(properties.getProperty("sslmode"))) {
            throw new GeneralSecurityException("PostgreSQL on Render requires sslmode=verify-full");
        }

        String rootCertificate = properties.getProperty("sslrootcert");
        if (rootCertificate == null || rootCertificate.isBlank()) {
            throw new GeneralSecurityException("PostgreSQL on Render requires an sslrootcert file");
        }

        KeyStore trustStore = KeyStore.getInstance("PKCS12");
        trustStore.load(null, null);
        try (InputStream input = Files.newInputStream(Path.of(rootCertificate))) {
            Collection<? extends Certificate> authorities =
                    CertificateFactory.getInstance("X.509").generateCertificates(input);
            if (authorities.isEmpty()) {
                throw new GeneralSecurityException("The PostgreSQL CA bundle is empty");
            }
            int index = 0;
            for (Certificate authority : authorities) {
                trustStore.setCertificateEntry("postgresql-ca-" + index++, authority);
            }
        }

        Provider provider = Conscrypt.newProviderBuilder().provideTrustManager(true).build();
        TrustManagerFactory trustManagers = TrustManagerFactory.getInstance("PKIX", provider);
        trustManagers.init(trustStore);
        SSLContext context = SSLContext.getInstance("TLS", provider);
        context.init(null, trustManagers.getTrustManagers(), null);
        factory = context.getSocketFactory();
    }

    @Override
    public Socket createSocket(Socket plainSocket, String host, int port, boolean autoClose) throws IOException {
        SSLSocket socket = (SSLSocket) factory.createSocket(plainSocket, host, port, autoClose);
        SSLParameters parameters = socket.getSSLParameters();
        parameters.setProtocols(new String[] {"TLSv1.3"});
        parameters.setEndpointIdentificationAlgorithm("HTTPS");
        socket.setSSLParameters(parameters);
        return socket;
    }
}
