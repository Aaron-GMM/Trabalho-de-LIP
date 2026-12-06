package biblioteca.view;

import biblioteca.model.Emprestimo;
import biblioteca.model.RelatorioCirculacao;

import java.io.ByteArrayOutputStream;
import java.nio.charset.Charset;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

final class RelatorioCirculacaoPdf {
    private static final Charset WIN_ANSI = Charset.forName("windows-1252");
    private static final DateTimeFormatter MES = DateTimeFormatter.ofPattern("MM/uuuu");
    private static final DateTimeFormatter DATA = DateTimeFormatter.ofPattern("dd/MM/uuuu");
    private static final int ALTURA_LINHA = 20;
    private static final int LIMITE_INFERIOR = 58;

    private RelatorioCirculacaoPdf() {}

    static byte[] gerar(RelatorioCirculacao.Mensal relatorio) {
        List<StringBuilder> paginas = montarPaginas(relatorio);
        int totalPaginas = paginas.size();
        for (int i = 0; i < totalPaginas; i++) {
            paginas.get(i).append("0.40 0.45 0.52 rg\n")
                    .append("BT /F1 9 Tf 485 28 Td (Página ")
                    .append(i + 1).append(" de ").append(totalPaginas)
                    .append(") Tj ET\n");
        }

        StringBuilder kids = new StringBuilder("[");
        for (int i = 0; i < totalPaginas; i++) {
            if (i > 0) {
                kids.append(' ');
            }
            kids.append(5 + i * 2).append(" 0 R");
        }
        kids.append(']');

        List<String> objetos = new ArrayList<>();
        objetos.add("<< /Type /Catalog /Pages 2 0 R >>");
        objetos.add("<< /Type /Pages /Kids " + kids + " /Count " + totalPaginas + " >>");
        objetos.add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
        objetos.add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");

        for (int i = 0; i < totalPaginas; i++) {
            int objetoConteudo = 6 + i * 2;
            String conteudo = paginas.get(i).toString();
            int tamanhoConteudo = conteudo.getBytes(WIN_ANSI).length;
            objetos.add("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] "
                    + "/Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> "
                    + "/Contents " + objetoConteudo + " 0 R >>");
            objetos.add("<< /Length " + tamanhoConteudo + " >>\nstream\n" + conteudo + "endstream");
        }

        ByteArrayOutputStream pdf = new ByteArrayOutputStream();
        pdf.writeBytes("%PDF-1.4\n%âãÏÓ\n".getBytes(WIN_ANSI));
        int[] offsets = new int[objetos.size()];
        for (int i = 0; i < objetos.size(); i++) {
            offsets[i] = pdf.size();
            pdf.writeBytes(((i + 1) + " 0 obj\n" + objetos.get(i) + "\nendobj\n").getBytes(WIN_ANSI));
        }

        int inicioXref = pdf.size();
        int totalReferencias = offsets.length + 1;
        StringBuilder xref = new StringBuilder("xref\n0 ").append(totalReferencias)
                .append("\n0000000000 65535 f \n");
        for (int offset : offsets) {
            xref.append(String.format(Locale.ROOT, "%010d 00000 n \n", offset));
        }
        xref.append("trailer\n<< /Size ").append(totalReferencias)
                .append(" /Root 1 0 R >>\nstartxref\n")
                .append(inicioXref).append("\n%%EOF\n");
        pdf.writeBytes(xref.toString().getBytes(WIN_ANSI));
        return pdf.toByteArray();
    }

    private static List<StringBuilder> montarPaginas(RelatorioCirculacao.Mensal relatorio) {
        List<StringBuilder> paginas = new ArrayList<>();
        StringBuilder pagina = new StringBuilder();
        paginas.add(pagina);

        String mesFormatado = MES.format(relatorio.mes());
        String referenciaFormatada = DATA.format(relatorio.dataReferencia());
        List<Emprestimo> emprestimos = relatorio.emprestimos();

        pagina.append("""
                0.12 0.23 0.37 rg
                BT /F1 12 Tf 40 795 Td (Biblioteca Comunitária) Tj ET
                BT /F2 20 Tf 40 765 Td (Relatório mensal de circulação e empréstimos) Tj ET
                0.28 0.32 0.40 rg
                BT /F1 10 Tf 40 742 Td (Mês: %s   |   Data de referência: %s) Tj ET
                0.92 0.95 0.98 rg
                40 696 515 26 re f
                0.12 0.23 0.37 rg
                BT /F2 11 Tf 52 705 Td (Indicador) Tj ET
                BT /F2 11 Tf 470 705 Td (Quantidade) Tj ET
                BT /F1 11 Tf 52 676 Td (Empréstimos realizados no mês) Tj ET
                BT /F2 11 Tf 470 676 Td (%d) Tj ET
                BT /F1 11 Tf 52 650 Td (Empréstimos ativos na data de referência) Tj ET
                BT /F2 11 Tf 470 650 Td (%d) Tj ET
                BT /F1 11 Tf 52 624 Td (Empréstimos atrasados na data de referência) Tj ET
                BT /F2 11 Tf 470 624 Td (%d) Tj ET
                0.82 0.86 0.91 RG
                40 666 m 555 666 l 40 640 m 555 640 l 40 614 m 555 614 l S
                0.28 0.32 0.40 rg
                BT /F1 9 Tf 40 594 Td (Obs.: os empréstimos atrasados também são contabilizados como ativos.) Tj ET
                0.12 0.23 0.37 rg
                BT /F2 13 Tf 40 562 Td (Empréstimos do período (%d)) Tj ET
                """.formatted(
                escapar(mesFormatado), escapar(referenciaFormatada),
                relatorio.realizados(), relatorio.ativos(), relatorio.atrasados(),
                emprestimos.size()));

        int y = desenharCabecalhoTabela(pagina, 530);

        if (emprestimos.isEmpty()) {
            pagina.append("0.36 0.40 0.47 rg\n")
                    .append("BT /F1 10 Tf 46 ").append(y)
                    .append(" Td (Nenhum empréstimo registrado para este período.) Tj ET\n");
            return paginas;
        }

        LocalDate referencia = relatorio.dataReferencia();
        for (Emprestimo emprestimo : emprestimos) {
            if (y < LIMITE_INFERIOR) {
                pagina = new StringBuilder();
                paginas.add(pagina);
                pagina.append("0.12 0.23 0.37 rg\n")
                        .append("BT /F2 13 Tf 40 792 Td (Biblioteca Comunitária — Empréstimos (")
                        .append(escapar(mesFormatado))
                        .append(")) Tj ET\n");
                y = desenharCabecalhoTabela(pagina, 756);
            }

            String leitor = limitar(emprestimo.getLeitor().getNome(), 22);
            String livro = limitar(emprestimo.getLivro().getTitulo(), 27);
            String exemplar = limitar(emprestimo.getExemplar().getCodigo(), 10);
            String dataEmprestimo = DATA.format(emprestimo.getDataEmprestimo());
            String prazo = DATA.format(emprestimo.getDataPrevistaDevolucao());
            String situacao = situacaoNaReferencia(emprestimo, referencia);

            pagina.append("0.11 0.14 0.20 rg\n")
                    .append("BT /F1 9 Tf 46 ").append(y).append(" Td (").append(escapar(leitor)).append(") Tj ET\n")
                    .append("BT /F1 9 Tf 168 ").append(y).append(" Td (").append(escapar(livro)).append(") Tj ET\n")
                    .append("BT /F1 9 Tf 320 ").append(y).append(" Td (").append(escapar(exemplar)).append(") Tj ET\n")
                    .append("BT /F1 9 Tf 372 ").append(y).append(" Td (").append(escapar(dataEmprestimo)).append(") Tj ET\n")
                    .append("BT /F1 9 Tf 434 ").append(y).append(" Td (").append(escapar(prazo)).append(") Tj ET\n")
                    .append("BT /F2 9 Tf 496 ").append(y).append(" Td (").append(escapar(situacao)).append(") Tj ET\n")
                    .append("0.88 0.91 0.95 RG\n")
                    .append("40 ").append(y - 6).append(" m 555 ").append(y - 6).append(" l S\n");
            y -= ALTURA_LINHA;
        }

        return paginas;
    }

    private static int desenharCabecalhoTabela(StringBuilder pagina, int yFundo) {
        int yTexto = yFundo + 7;
        pagina.append("0.92 0.95 0.98 rg\n")
                .append("40 ").append(yFundo).append(" 515 22 re f\n")
                .append("0.12 0.23 0.37 rg\n")
                .append("BT /F2 9 Tf 46 ").append(yTexto).append(" Td (Leitor) Tj ET\n")
                .append("BT /F2 9 Tf 168 ").append(yTexto).append(" Td (Livro) Tj ET\n")
                .append("BT /F2 9 Tf 320 ").append(yTexto).append(" Td (Exemplar) Tj ET\n")
                .append("BT /F2 9 Tf 372 ").append(yTexto).append(" Td (Empréstimo) Tj ET\n")
                .append("BT /F2 9 Tf 434 ").append(yTexto).append(" Td (Prazo) Tj ET\n")
                .append("BT /F2 9 Tf 496 ").append(yTexto).append(" Td (Situação) Tj ET\n");
        return yFundo - 18;
    }

    private static String situacaoNaReferencia(Emprestimo emprestimo, LocalDate referencia) {
        LocalDate devolucao = emprestimo.getDataDevolucao();
        if (devolucao != null && !devolucao.isAfter(referencia)) {
            return "Devolvido";
        }
        return referencia.isAfter(emprestimo.getDataPrevistaDevolucao()) ? "Atrasado" : "Em aberto";
    }

    private static String limitar(String texto, int maximo) {
        if (texto == null) {
            return "";
        }
        String limpo = texto.trim();
        if (limpo.length() <= maximo) {
            return limpo;
        }
        return limpo.substring(0, maximo - 1) + "…";
    }

    private static String escapar(String texto) {
        if (texto == null) {
            return "";
        }
        StringBuilder sb = new StringBuilder(texto.length());
        for (int i = 0; i < texto.length(); i++) {
            char c = texto.charAt(i);
            switch (c) {
                case '\\' -> sb.append("\\\\");
                case '(' -> sb.append("\\(");
                case ')' -> sb.append("\\)");
                case '\r', '\n', '\t' -> sb.append(' ');
                default -> sb.append(c < 0x20 ? ' ' : c);
            }
        }
        return sb.toString();
    }
}
